"use server";

import { redirect } from "next/navigation";
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "./session";

const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido.").toLowerCase(),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.")
});

export type LoginState = {
  error?: string;
};

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    include: {
      memberships: {
        where: { status: "active" },
        include: { organization: true, role: true },
        take: 1
      }
    }
  });

  if (!user || user.status !== "active") {
    return { error: "Credenciais inválidas." };
  }

  const validPassword = await compare(parsed.data.password, user.passwordHash);
  const membership = user.memberships[0];

  if (!validPassword || !membership) {
    return { error: "Credenciais inválidas." };
  }

  await createSession({
    userId: user.id,
    organizationId: membership.organizationId,
    membershipId: membership.id
  });

  await prisma.auditLog.create({
    data: {
      organizationId: membership.organizationId,
      actorId: user.id,
      action: "auth.login",
      entityType: "User",
      entityId: user.id,
      metadataJson: JSON.stringify({ role: membership.role.key })
    }
  });

  redirect("/app");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
