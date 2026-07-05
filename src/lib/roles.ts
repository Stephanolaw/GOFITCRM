import type { Role } from "@/generated/prisma/enums";

export type Section =
  | "dashboard"
  | "clients"
  | "orders"
  | "funnel"
  | "products"
  | "cutting"
  | "sewers"
  | "expenses"
  | "analytics"
  | "tasks"
  | "staff";

export const SECTION_META: Record<Section, { label: string; href: string }> = {
  dashboard: { label: "Дашборд", href: "/dashboard" },
  clients: { label: "Клиенты", href: "/clients" },
  orders: { label: "Заказы", href: "/orders" },
  funnel: { label: "Воронка продаж", href: "/funnel" },
  products: { label: "Товары и склад", href: "/products" },
  cutting: { label: "Крой", href: "/cutting" },
  sewers: { label: "Швеи", href: "/sewers" },
  expenses: { label: "Расходы", href: "/expenses" },
  analytics: { label: "Аналитика", href: "/analytics" },
  tasks: { label: "Задачи", href: "/tasks" },
  staff: { label: "Сотрудники", href: "/staff" },
};

const ALL_SECTIONS: Section[] = [
  "dashboard",
  "clients",
  "orders",
  "funnel",
  "products",
  "cutting",
  "sewers",
  "expenses",
  "analytics",
  "tasks",
  "staff",
];

export const ROLE_META: Record<
  Role,
  { label: string; allowed: Section[]; canEdit: boolean }
> = {
  ADMIN: { label: "Администратор", allowed: ALL_SECTIONS, canEdit: true },
  MANAGER: {
    label: "Менеджер",
    allowed: ALL_SECTIONS.filter((s) => s !== "staff"),
    canEdit: true,
  },
  SMM: { label: "SMM · реклама", allowed: ["analytics", "products"], canEdit: false },
  SEWER: { label: "Швея", allowed: ["orders", "sewers", "products"], canEdit: false },
  CUTTER: { label: "Закройщик", allowed: ["cutting", "products"], canEdit: false },
};

export function sectionLabelForRole(section: Section, role: Role): string {
  if (section === "sewers" && role === "SEWER") return "Моя смена";
  return SECTION_META[section].label;
}

export function isSectionAllowed(section: Section, role: Role): boolean {
  return ROLE_META[role].allowed.includes(section);
}

export function firstAllowedSection(role: Role): Section {
  return ROLE_META[role].allowed[0];
}

export function canEditForRole(role: Role): boolean {
  return ROLE_META[role].canEdit;
}

export function showPricesForRole(role: Role): boolean {
  return role !== "SEWER";
}

export function showPayoutForRole(role: Role): boolean {
  return role !== "SEWER";
}
