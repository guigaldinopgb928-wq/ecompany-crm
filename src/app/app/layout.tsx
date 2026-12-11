import { AppShell } from "@/components/layout/app-shell";
import { requireCurrentUser } from "@/server/auth/session";

export default async function AuthenticatedLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const current = await requireCurrentUser();

  return (
    <AppShell
      user={{ name: current.user.name, email: current.user.email }}
      organization={{ name: current.organization.name }}
      role={{ name: current.role.name }}
    >
      {children}
    </AppShell>
  );
}
