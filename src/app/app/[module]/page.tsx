import { notFound } from "next/navigation";
import { Boxes, CheckCircle2, Clock3, LockKeyhole } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCurrentUser } from "@/server/auth/session";

const modules: Record<
  string,
  {
    title: string;
    phase: string;
    items: string[];
  }
> = {
  proposals: {
    title: "Propostas",
    phase: "Fase 3",
    items: ["Catálogo de serviços", "Itens e versões", "PDF", "Aprovação e conversão"]
  },
  contracts: {
    title: "Contratos",
    phase: "Fase 3",
    items: ["Modelos", "Vigência e renovações", "Alertas", "Assinatura configurável"]
  },
  projects: {
    title: "Projetos de e-commerce",
    phase: "Fase 3",
    items: ["Briefing", "Cronograma", "Checklist de lançamento", "Mudanças de escopo"]
  },
  tasks: {
    title: "Tarefas e equipe",
    phase: "Fase 3",
    items: ["Responsáveis", "Prazos", "Comentários", "Apontamento de horas"]
  },
  finance: {
    title: "Financeiro",
    phase: "Fase 4",
    items: ["Contas a receber", "Fluxo de caixa", "Margem por projeto", "Inadimplência"]
  },
  campaigns: {
    title: "Tráfego pago",
    phase: "Fase 5",
    items: ["Meta Ads", "Google Ads", "Snapshots manuais", "Métricas importadas"]
  },
  reports: {
    title: "Relatórios",
    phase: "Fase 4",
    items: ["Funil comercial", "Receita", "Produtividade", "Exportações CSV/PDF"]
  },
  automations: {
    title: "Automações",
    phase: "Fase 5",
    items: ["Eventos e ações", "Logs", "Idempotência", "Reprocessamento seguro"]
  }
};

export default async function PlannedModulePage({
  params
}: {
  params: Promise<{ module: string }>;
}) {
  await requireCurrentUser();
  const { module } = await params;
  const config = modules[module];

  if (!config) notFound();

  return (
    <div className="space-y-6">
      <section>
        <Badge variant="secondary">{config.phase}</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{config.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Área planejada no roadmap. Ela ainda não está marcada como operacional porque falta CRUD,
          autorização por recurso e testes específicos.
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Critérios antes de liberar</CardTitle>
            <CardDescription>Não há botões decorativos nesta tela.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {config.items.map((item) => (
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2" key={item}>
                <Clock3 className="size-4 text-primary" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checklist técnico</CardTitle>
            <CardDescription>O módulo só será concluído quando estes itens passarem.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <ChecklistItem icon={<Boxes className="size-4" />} label="Modelo e migração versionada" />
            <ChecklistItem icon={<LockKeyhole className="size-4" />} label="Autorização server-side" />
            <ChecklistItem icon={<CheckCircle2 className="size-4" />} label="Testes de persistência" />
            <ChecklistItem icon={<CheckCircle2 className="size-4" />} label="Fluxo validado em browser" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ChecklistItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-background p-3 text-sm">
      <span className="text-primary">{icon}</span>
      {label}
    </div>
  );
}
