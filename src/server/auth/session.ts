import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import type { PermissionKey } from "./permissions";
import { hasPermission } from "./permissions";

const sessionCookie = "ecompany_session";
const issuer = "ecompany-crm";

type SessionPayload = {
  userId: string;
  organizationId: string;
  membershipId: string;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
}

export async function readSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;

  if (!token) return null;

  try {
    const verified = await jwtVerify(token, getSecret(), { issuer });
    const payload = verified.payload as Partial<SessionPayload>;

    if (!payload.userId || !payload.organizationId || !payload.membershipId) {
      return null;
    }

    return {
      userId: payload.userId,
      organizationId: payload.organizationId,
      membershipId: payload.membershipId
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await readSession();
  if (!session) return null;

  const membership = await prisma.membership.findFirst({
    where: {
      id: session.membershipId,
      userId: session.userId,
      organizationId: session.organizationId,
      status: "active"
    },
    include: {
      user: true,
      organization: true,
      role: {
        include: {
          permissions: {
            include: {
              permission: true
            }
          }
        }
      }
    }
  });

  if (!membership || membership.user.status !== "active") return null;

  return {
    user: membership.user,
    organization: membership.organization,
    membership,
    role: membership.role,
    permissions: membership.role.permissions.map((item) => item.permission.key)
  };
}

export async function requireCurrentUser() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  return current;
}

export async function requirePermission(permission: PermissionKey) {
  const current = await requireCurrentUser();
  if (!hasPermission(current.permissions, permission)) {
    redirect("/app/forbidden");
  }
  return current;
}
