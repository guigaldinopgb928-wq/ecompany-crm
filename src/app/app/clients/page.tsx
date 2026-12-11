import Link from "next/link";
import { ExternalLink } from "lucide-react";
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
import { getRecentClients } from "@/server/crm/queries";
import { requirePermission } from "@/server/auth/session";

export default async function ClientsPage() {
  const current = await requirePermission("clients.read");
  const clients = await getRecentClients(current.organization.id);

  return (
    <div className="space-y-6">
      <section>
        <Badge variant="secondary">Clientes 360</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Clientes</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Base persistida com dados cadastrais, contato principal e projetos vinculados. CRUD
          completo, documentos e portal entram nas próximas fases.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Contas recentes</CardTitle>
          <CardDescription>Dados isolados por organização e carregados via servidor.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Segmento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Projetos</TableHead>
                <TableHead>Site</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="font-medium">{client.name}</div>
                    <div className="text-xs text-muted-foreground">{client.document}</div>
                  </TableCell>
                  <TableCell>{client.segment ?? "Não informado"}</TableCell>
                  <TableCell>
                    <Badge variant={client.status === "active" ? "success" : "secondary"}>
                      {client.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {client.contacts[0]?.name ?? "Sem contato principal"}
                    <div className="text-xs text-muted-foreground">{client.contacts[0]?.email}</div>
                  </TableCell>
                  <TableCell>{client.projects.length}</TableCell>
                  <TableCell>
                    {client.website ? (
                      <Link
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                        href={client.website}
                        target="_blank"
                      >
                        abrir <ExternalLink className="size-3" />
                      </Link>
                    ) : (
                      "Não informado"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
