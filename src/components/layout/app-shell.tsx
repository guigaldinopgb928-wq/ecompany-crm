"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeDollarSign,
  BarChart3,
  Bell,
  Bot,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Command,
  FileSignature,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Search,
  Settings,
  ShieldCheck,
  UsersRound
} from "lucide-react";
import { logoutAction } from "@/server/auth/actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const navGroups = [
  {
    label: "Operação",
    items: [
      { href: "/app", label: "Dashboard", icon: LayoutDashboard },
      { href: "/app/crm", label: "CRM comercial", icon: KanbanSquare },
      { href: "/app/clients", label: "Clientes 360", icon: Building2 },
      { href: "/app/projects", label: "Projetos", icon: BriefcaseBusiness },
      { href: "/app/tasks", label: "Tarefas", icon: ClipboardCheck }
    ]
  },
  {
    label: "Receita",
    items: [
      { href: "/app/proposals", label: "Propostas", icon: FileSignature },
      { href: "/app/contracts", label: "Contratos", icon: ShieldCheck },
      { href: "/app/finance", label: "Financeiro", icon: BadgeDollarSign },
      { href: "/app/campaigns", label: "Tráfego pago", icon: Megaphone }
    ]
  },
  {
    label: "Gestão",
    items: [
      { href: "/app/reports", label: "Relatórios", icon: BarChart3 },
      { href: "/app/automations", label: "Automações", icon: Bot },
      { href: "/app/settings", label: "Configurações", icon: Settings }
    ]
  }
];

type AppShellProps = {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
  };
  organization: {
    name: string;
  };
  role: {
    name: string;
  };
};

export function AppShell({ children, user, organization, role }: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allItems = useMemo(() => navGroups.flatMap((group) => group.items), []);
  const filteredItems = allItems.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r bg-card/95 backdrop-blur md:flex md:flex-col",
          collapsed ? "w-20" : "w-72"
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b px-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
            e
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{organization.name} CRM</p>
              <p className="truncate text-xs text-muted-foreground">Agência de e-commerce</p>
            </div>
          ) : null}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div className="mb-5" key={group.label}>
              {!collapsed ? (
                <p className="mb-2 px-2 text-xs font-semibold uppercase text-muted-foreground">
                  {group.label}
                </p>
              ) : null}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
                  return (
                    <Link
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                        active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                        collapsed && "justify-center px-0"
                      )}
                      href={item.href}
                      key={item.href}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="size-4 shrink-0" />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t p-3">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-center"
            aria-label={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            {!collapsed ? "Recolher" : null}
          </Button>
        </div>
      </aside>

      <div className={cn("min-h-screen transition-[padding]", collapsed ? "md:pl-20" : "md:pl-72")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/88 px-4 backdrop-blur">
          <button
            type="button"
            className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-md border bg-card px-3 text-left text-sm text-muted-foreground md:max-w-md"
            onClick={() => setCommandOpen(true)}
          >
            <Search className="size-4 shrink-0" />
            <span className="truncate">Buscar módulos, clientes e ações</span>
            <kbd className="ml-auto hidden rounded border bg-muted px-1.5 py-0.5 text-xs md:inline-flex">
              Ctrl K
            </kbd>
          </button>

          <div className="ml-3 flex items-center gap-2">
            <Button variant="outline" size="icon-sm" aria-label="Notificações">
              <Bell className="size-4" />
            </Button>
            <ThemeToggle />
            <form action={logoutAction}>
              <Button variant="outline" size="icon-sm" aria-label="Sair" type="submit">
                <LogOut className="size-4" />
              </Button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 md:px-6 lg:px-8">{children}</main>
      </div>

      {commandOpen ? (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="mx-auto mt-20 w-full max-w-xl rounded-lg border bg-card shadow-xl">
            <div className="flex items-center gap-3 border-b px-4 py-3">
              <Command className="size-4 text-primary" />
              <input
                autoFocus
                className="h-10 flex-1 bg-transparent text-sm outline-none"
                placeholder="Digite para filtrar áreas do CRM"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <Button type="button" variant="ghost" size="sm" onClick={() => setCommandOpen(false)}>
                Fechar
              </Button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {filteredItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent"
                    href={item.href}
                    key={item.href}
                    onClick={() => setCommandOpen(false)}
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {filteredItems.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Nenhum módulo encontrado.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className="fixed bottom-4 right-4 hidden rounded-full border bg-card px-3 py-2 text-xs text-muted-foreground shadow-sm md:block">
        {user.name} · {role.name}
        <Badge className="ml-2" variant="success">
          sessão ativa
        </Badge>
      </div>
    </div>
  );
}
