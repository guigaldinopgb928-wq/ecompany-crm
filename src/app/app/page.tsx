import {
  AlertTriangle,
  BadgeDollarSign,
  BarChart3,
  BriefcaseBusiness,
  ClipboardCheck,
  FileSignature,
  Megaphone,
  TrendingUp,
  UsersRound
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignChart } from "@/components/dashboard/campaign-chart";
import { formatBrl, formatPercent } from "@/lib/format";
import { getDashboardMetrics } from "@/server/dashboard/metrics";
import { requirePermission } from "@/server/auth/session";

const formulas = [
  "Taxa de conversão = oportunidades ganhas / leads cadastrados.",
  "Ticket médio = valor total ganho / oportunidades ganhas.",
  "MRR apresentado = faturas pagas recorrentes no seed da organização.",
  "ROAS = receita atribuída / investimento de mídia."
];

export default async function DashboardPage() {
  const current = await requirePermission("dashboard.read");
  const metrics = await getDashboardMetrics(current.organization.id);

  const cards = [
    {
      label: "Receita total ganha",
      value: formatBrl(metrics.totalRevenue),
      detail: "Oportunidades marcadas como ganho",
      icon: BadgeDollarSign
    },
    {
      label: "Pipeline aberto",
      value: formatBrl(metrics.totalPipeline),
      detail: `${metrics.openOpportunities} oportunidades em negociação`,
      icon: TrendingUp
    },
    {
      label: "Conversão",
      value: formatPercent(metrics.conversionRate),
      detail: `${metrics.leads} leads no período base`,
      icon: UsersRound
    },
    {
      label: "Ticket médio",
      value: formatBrl(metrics.averageTicket),
      detail: "Calculado sobre vendas ganhas",
      icon: BarChart3
    }
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="secondary">Fase 1 · base operacional</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Dashboard executivo</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Indicadores calculados a partir do banco da organização, com fórmulas documentadas e
            escopo claro para as próximas fases.
          </p>
        </div>
        <div className="rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground">
          Fuso: {current.organization.timezone} · Moeda: {current.organization.currency}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>{card.label}</CardTitle>
                <Icon className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">{card.value}</div>
                <p className="mt-1 text-sm text-muted-foreground">{card.detail}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Campanhas e resultado</CardTitle>
            <CardDescription>
              Dados manuais no seed; integrações oficiais exigem credenciais aprovadas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CampaignChart
              spend={metrics.campaignResults.spend}
              revenue={metrics.campaignResults.revenue}
              leads={metrics.campaignResults.leads}
            />
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <MetricPill label="CPC" value={formatBrl(metrics.campaignResults.cpc)} />
              <MetricPill label="CPL" value={formatBrl(metrics.campaignResults.cpl)} />
              <MetricPill label="CTR" value={formatPercent(metrics.campaignResults.ctr)} />
              <MetricPill label="ROAS" value={`${metrics.campaignResults.roas.toFixed(1)}x`} />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Alertas operacionais</CardTitle>
              <CardDescription>Priorização para gestão da agência.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <AlertRow
                icon={<FileSignature className="size-4" />}
                label={`${metrics.proposals} propostas abertas`}
              />
              <AlertRow
                icon={<BriefcaseBusiness className="size-4" />}
                label={`${metrics.projects} projetos ativos`}
              />
              <AlertRow
                icon={<ClipboardCheck className="size-4" />}
                label={`${metrics.tasks} tarefas pendentes`}
              />
              <AlertRow
                danger={metrics.overdueInvoices > 0}
                icon={<AlertTriangle className="size-4" />}
                label={`${metrics.overdueInvoices} cobrança em atraso`}
              />
              <AlertRow
                icon={<Megaphone className="size-4" />}
                label={`${metrics.campaigns} campanha ativa`}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fórmulas documentadas</CardTitle>
              <CardDescription>Base auditável para relatórios futuros.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {formulas.map((formula) => (
                  <li className="rounded-md bg-muted px-3 py-2" key={formula}>
                    {formula}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function AlertRow({
  icon,
  label,
  danger = false
}: {
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
      <div className="flex items-center gap-2 text-sm">
        <span className={danger ? "text-destructive" : "text-primary"}>{icon}</span>
        <span>{label}</span>
      </div>
      <Badge variant={danger ? "destructive" : "outline"}>{danger ? "atenção" : "ok"}</Badge>
    </div>
  );
}
