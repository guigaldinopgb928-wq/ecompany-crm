# eCompany CRM: gestão comercial e operacional para agências de marketing

CRM multiempresa para uma agência de marketing digital acompanhar leads, clientes, campanhas e o financeiro em um só lugar, com permissões por função e um portal para o cliente final.

> **Status:** fase 1 entregue (autenticação, permissões, painel, CRM comercial, clientes, configurações e portal do cliente). Propostas, contratos, projetos e financeiro já estão modelados no banco e aparecem no menu, mas as telas ainda são o planejamento das próximas fases.

## O problema

Agências pequenas costumam controlar leads em planilha, propostas em documentos soltos e resultados de campanha em cada plataforma de anúncio. Ninguém vê o funil inteiro, e o cliente precisa pedir relatório por mensagem.

## O que está pronto

- **Login com sessão segura:** senha com hash bcrypt, token JWT assinado (`jose`) em cookie `httpOnly`, expiração de 8 horas e middleware que protege as rotas `/app`.
- **Permissões por função (RBAC):** 17 permissões (ex.: `crm.write`, `finance.read`, `audit.read`) agrupadas nas funções dono, gerente de operações, vendas, financeiro e produção. As páginas conferem a permissão no servidor e redirecionam para `/app/forbidden` quando falta acesso.
- **Painel** com métricas de campanhas e gráfico (Recharts).
- **CRM comercial:** funil com etapas, oportunidades e clientes.
- **Portal do cliente** com acesso próprio.
- **Registro de auditoria** do login.
- **Validação de CPF e CNPJ** pelos dígitos verificadores.
- **Tema claro e escuro.**

## Modelo de dados

O esquema Prisma tem 37 modelos, organizados por área:

| Área | Modelos |
| --- | --- |
| Multiempresa e acesso | Organization, User, Membership, Role, Permission, RolePermission, ClientPortalAccess, AuditLog |
| Comercial | Lead, Pipeline, Stage, Opportunity, Activity, Note, Attachment |
| Clientes e entrega | Client, Contact, Service, Proposal, ProposalItem, Contract, Project, ProjectPhase, Task, TaskComment, Approval, ChangeRequest |
| Mídia paga | AdAccount, Campaign, MetricSnapshot |
| Financeiro | Invoice, Payment, Expense, RecurringCharge |
| Automação | Notification, Automation, AutomationRun, IntegrationConnection |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 (SQLite em desenvolvimento) · Zod · Recharts · Vitest · Playwright

## Decisões técnicas

| Decisão | Motivo |
| --- | --- |
| Permissões no servidor, não só no menu | Esconder um botão não impede o acesso; a checagem acontece antes de renderizar a página |
| `organizationId` em quase todas as tabelas | Permite atender várias empresas no mesmo banco sem misturar dados |
| Modelar o banco inteiro antes das telas | As próximas fases não exigem migrações que quebrem dados existentes |
| SQLite no desenvolvimento | Roda sem instalar banco; o Prisma permite trocar para PostgreSQL |

## Como rodar

```bash
npm install
cp .env.example .env      # defina AUTH_SECRET com pelo menos 32 caracteres
npm run db:setup          # cria o banco local e carrega dados de demonstração
npm run dev               # http://127.0.0.1:3000
npm test                  # testes de permissões, métricas e CPF/CNPJ
npm run test:e2e          # login e painel no navegador (Playwright)
```

Os dados de demonstração criam um usuário `admin@ecompany.local` com a senha definida em `prisma/seed.ts`. Ela serve só para o ambiente local.

## Estrutura

```
src/app/            Rotas: /login, /app (painel, crm, clientes, configurações), /portal
src/server/auth/    Sessão, ações de login e mapa de permissões
src/server/crm/     Consultas do CRM
src/server/dashboard/ Métricas do painel
src/server/validation/ CPF e CNPJ
prisma/             Esquema, migração inicial e dados de demonstração
tests/              Testes unitários e e2e
```

## Próximos passos

- Telas de propostas (com PDF), contratos, projetos e financeiro, que já têm o modelo de dados.
- Registro de auditoria também nas ações de escrita.
- Integração com as contas de anúncio para alimentar `MetricSnapshot` automaticamente.
