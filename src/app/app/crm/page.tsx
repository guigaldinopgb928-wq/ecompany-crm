import { CalendarClock, CircleDollarSign, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBrl, shortDate } from "@/lib/format";
import { getPipelineBoard } from "@/server/crm/queries";
import { requirePermission } from "@/server/auth/session";

export default async function CrmPage() {
  const current = await requirePermission("crm.read");
  const pipeline = await getPipelineBoard(current.organization.id);

  return (
    <div className="space-y-6">
      <section>
        <Badge variant="secondary">Pipeline configurável</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">CRM comercial</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Visualização persistida das etapas do funil obrigatório: lead recebido, qualificação,
          reunião, diagnóstico, proposta, negociação, ganho e perda.
        </p>
      </section>

      <div className="grid gap-4 overflow-x-auto pb-2 xl:grid-cols-4 2xl:grid-cols-8">
        {pipeline?.stages.map((stage) => (
          <Card className="min-w-72" key={stage.id}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>{stage.name}</CardTitle>
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: stage.color }}
                  aria-hidden
                />
              </div>
              <CardDescription>
                {stage.opportunities.length} oportunidade(s) · {stage.probability}% prob.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {stage.opportunities.length > 0 ? (
                stage.opportunities.map((opportunity) => (
                  <article className="rounded-lg border bg-background p-3" key={opportunity.id}>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-sm font-semibold leading-snug">{opportunity.title}</h2>
                      <Badge
                        variant={
                          opportunity.status === "won"
                            ? "success"
                            : opportunity.status === "lost"
                              ? "outline"
                              : "secondary"
                        }
                      >
                        {opportunity.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-lg font-semibold">{formatBrl(opportunity.amount)}</p>
                    <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <UserRound className="size-3.5" />
                        {opportunity.client?.name ?? opportunity.lead?.companyName ?? "Sem empresa"}
                      </p>
                      <p className="flex items-center gap-2">
                        <CircleDollarSign className="size-3.5" />
                        Responsável: {opportunity.owner?.name ?? "Não atribuído"}
                      </p>
                      {opportunity.forecastCloseAt ? (
                        <p className="flex items-center gap-2">
                          <CalendarClock className="size-3.5" />
                          Previsão: {shortDate.format(opportunity.forecastCloseAt)}
                        </p>
                      ) : null}
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
                  Sem oportunidades nesta etapa.
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
