import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/server/auth/session";

export default async function SettingsPage() {
  const current = await requirePermission("settings.read");
  const [roles, integrations, auditLogs] = await Promise.all([
    prisma.role.findMany({
      where: { organizationId: current.organization.id },
      include: {
        permissions: {
          include: {
            permission: true
          }
        },
        memberships: true
      },
      orderBy: { name: "asc" }
    }),
    prisma.integrationConnection.findMany({
      where: { organizationId: current.organization.id },
      orderBy: { provider: "asc" }
    }),
    prisma.auditLog.findMany({
      where: { organizationId: current.organization.id },
      orderBy: { createdAt: "desc" },
      take: 5
    })
  ]);

  return (
    <div className="space-y-6">
      <section>
        <Badge variant="secondary">Segurança e operação</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Configurações</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Papéis, permissões, integrações e auditoria inicial. Alterações administrativas serão
          liberadas com telas e testes próprios nas próximas fases.
        </p>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Papéis e permissões</CardTitle>
            <CardDescription>RBAC aplicado no servidor por organização.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Papel</TableHead>
                  <TableHead>Membros</TableHead>
                  <TableHead>Permissões</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        <ShieldCheck className="size-4 text-primary" />
                        {role.name}
                      </div>
                      <div className="text-xs text-muted-foreground">{role.description}</div>
                    </TableCell>
                    <TableCell>{role.memberships.length}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {role.permissions.slice(0, 8).map((item) => (
                          <Badge variant="outline" key={item.permissionId}>
                            {item.permission.key}
                          </Badge>
                        ))}
                        {role.permissions.length > 8 ? (
                          <Badge variant="secondary">+{role.permissions.length - 8}</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Integrações</CardTitle>
              <CardDescription>Conectores modelados, sem credenciais de produção.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {integrations.map((integration) => (
                <div
                  className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2"
                  key={integration.id}
                >
                  <span className="text-sm font-medium">{integration.provider}</span>
                  <Badge variant="warning">{integration.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Auditoria recente</CardTitle>
              <CardDescription>Eventos gravados por organização.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {auditLogs.map((log) => (
                <div className="rounded-lg border bg-muted/30 px-3 py-2 text-sm" key={log.id}>
                  <p className="font-medium">{log.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.entityType} · {log.entityId}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
