import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
              e
            </div>
            <div>
              <p className="text-lg font-semibold">eCompany CRM</p>
              <p className="text-sm text-muted-foreground">Operação comercial e e-commerce</p>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-6 shadow-sm glass-border">
            <div className="mb-6 space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight">Acesse sua operação</h1>
              <p className="text-sm text-muted-foreground">
                Ambiente inicial com dados persistidos, permissões e métricas reais do seed.
              </p>
            </div>
            <LoginForm />
          </div>
        </div>
      </section>

      <aside className="hidden min-h-screen border-l bg-[#07111f] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="mb-10 inline-flex rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 text-sm text-blue-100">
            Fase 1 em execução
          </div>
          <h2 className="max-w-xl text-4xl font-semibold leading-tight">
            CRM premium para vender, entregar e medir lojas virtuais com governança.
          </h2>
        </div>
        <div className="grid gap-3 text-sm text-blue-50/80">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            Multi-tenant com organização, papéis e permissões no servidor.
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            Persistência local real via Prisma, pronta para migração controlada para Postgres.
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            Métricas comerciais calculadas a partir de leads, oportunidades, faturas e campanhas.
          </div>
        </div>
      </aside>
    </main>
  );
}
