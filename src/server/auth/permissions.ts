export const permissions = [
  ["dashboard.read", "Ver dashboard", "dashboard"],
  ["crm.read", "Ver CRM comercial", "crm"],
  ["crm.write", "Gerenciar CRM comercial", "crm"],
  ["clients.read", "Ver clientes", "clients"],
  ["clients.write", "Gerenciar clientes", "clients"],
  ["proposals.read", "Ver propostas", "proposals"],
  ["proposals.write", "Gerenciar propostas", "proposals"],
  ["contracts.read", "Ver contratos", "contracts"],
  ["contracts.write", "Gerenciar contratos", "contracts"],
  ["projects.read", "Ver projetos", "projects"],
  ["projects.write", "Gerenciar projetos", "projects"],
  ["finance.read", "Ver financeiro", "finance"],
  ["finance.write", "Gerenciar financeiro", "finance"],
  ["settings.read", "Ver configurações", "settings"],
  ["settings.write", "Gerenciar configurações", "settings"],
  ["portal.read", "Acessar portal do cliente", "portal"],
  ["audit.read", "Ver auditoria", "security"]
] as const;

export type PermissionKey = (typeof permissions)[number][0];

export const rolePermissionMap: Record<string, PermissionKey[]> = {
  owner: permissions.map(([key]) => key),
  ops_manager: [
    "dashboard.read",
    "crm.read",
    "crm.write",
    "clients.read",
    "clients.write",
    "proposals.read",
    "proposals.write",
    "contracts.read",
    "projects.read",
    "projects.write",
    "finance.read",
    "settings.read",
    "audit.read"
  ],
  sales: [
    "dashboard.read",
    "crm.read",
    "crm.write",
    "clients.read",
    "clients.write",
    "proposals.read",
    "proposals.write"
  ],
  finance: [
    "dashboard.read",
    "clients.read",
    "contracts.read",
    "finance.read",
    "finance.write"
  ],
  production: ["dashboard.read", "clients.read", "projects.read", "projects.write"]
};

export function hasPermission(granted: string[], required: PermissionKey) {
  return granted.includes(required);
}
