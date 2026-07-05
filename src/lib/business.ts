// Shared business logic ported from the GOFIT CRM v3 prototype:
// workday-based production deadlines, status styling, and small formatters.

export function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

export function addWorkdays(start: Date, days: number): Date {
  const d = new Date(start);
  let remaining = days;
  while (remaining > 0) {
    d.setDate(d.getDate() + 1);
    if (!isWeekend(d)) remaining -= 1;
  }
  return d;
}

/** Workdays between now and target (negative if target is in the past). */
export function workdaysLeft(target: Date, from: Date = new Date()): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const sign = b >= a ? 1 : -1;
  let count = 0;
  const cursor = new Date(a);
  while (cursor.getTime() !== b.getTime()) {
    cursor.setDate(cursor.getDate() + sign);
    if (!isWeekend(cursor)) count += sign;
  }
  return count;
}

export type DuePill = { label: string; bg: string; fg: string };

export function dueInfo(takenAt: Date | null, dueDays: number): DuePill & { daysLeft: number | null } {
  if (!takenAt) {
    return { label: "Не в работе", bg: "#efefec", fg: "#82827a", daysLeft: null };
  }
  const due = addWorkdays(takenAt, dueDays);
  const daysLeft = workdaysLeft(due);
  if (daysLeft < 0) {
    return {
      label: `Просрочено на ${Math.abs(daysLeft)} дн.`,
      bg: "#fbe3dd",
      fg: "#bb3a22",
      daysLeft,
    };
  }
  if (daysLeft <= 2) {
    return { label: daysLeft === 0 ? "Срок сегодня" : `Осталось ${daysLeft} дн.`, bg: "#e8e2d4", fg: "#8a713f", daysLeft };
  }
  return { label: `Осталось ${daysLeft} дн.`, bg: "#e2ebdf", fg: "#5a7a55", daysLeft };
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  NEW: "Новый",
  PAID: "Оплачен",
  SHIPPED: "Отправлен",
  DELIVERED: "Доставлен",
  RETURNED: "Возврат",
};

export function orderStatusStyle(status: string): { bg: string; fg: string } {
  switch (status) {
    case "NEW":
      return { bg: "#efefec", fg: "#82827a" };
    case "PAID":
      return { bg: "#e8e2d4", fg: "#8a713f" };
    case "SHIPPED":
      return { bg: "#ded1bf", fg: "#1b1916" };
    case "DELIVERED":
      return { bg: "#e2ebdf", fg: "#5a7a55" };
    case "RETURNED":
      return { bg: "#fbe3dd", fg: "#bb3a22" };
    default:
      return { bg: "#efefec", fg: "#82827a" };
  }
}

export const SEGMENT_LABEL: Record<string, string> = {
  VIP: "VIP",
  REGULAR: "Постоянная",
  NEW: "Новая",
  DORMANT: "Спящая",
};

export function segmentStyle(segment: string): { bg: string; fg: string } {
  switch (segment) {
    case "VIP":
      return { bg: "#1b1916", fg: "#f7f7f5" };
    case "REGULAR":
      return { bg: "#e2ebdf", fg: "#5a7a55" };
    case "NEW":
      return { bg: "#e8e2d4", fg: "#8a713f" };
    case "DORMANT":
      return { bg: "#efefec", fg: "#a3a39c" };
    default:
      return { bg: "#efefec", fg: "#82827a" };
  }
}

export const CHANNEL_LABEL: Record<string, string> = {
  INSTAGRAM: "Instagram",
  SITE: "Сайт",
  OFFLINE: "Офлайн",
};

export const CATEGORY_LABEL: Record<string, string> = {
  SPORT: "Спорт",
  CASUAL: "Кежуал",
};

export function stockStatus(stock: number): { label: string; bg: string; fg: string } {
  if (stock <= 0) return { label: "НЕТ", bg: "#fbe3dd", fg: "#bb3a22" };
  if (stock < 10) return { label: "МАЛО", bg: "#e8e2d4", fg: "#8a713f" };
  return { label: "ЕСТЬ", bg: "#e2ebdf", fg: "#5a7a55" };
}

export const FUNNEL_STAGE_LABEL: Record<string, string> = {
  CONTACT: "Контакт",
  CORRESPONDENCE: "Переписка",
  PAYMENT: "Оплата",
  CUTTING: "Крой",
  SEWING: "Пошив",
  SHIPPING: "Отправка",
  DELIVERY_CONTROL: "Контроль получения",
};

export const FUNNEL_STAGE_ORDER = [
  "CONTACT",
  "CORRESPONDENCE",
  "PAYMENT",
  "CUTTING",
  "SEWING",
  "SHIPPING",
  "DELIVERY_CONTROL",
] as const;

export type AwardTierStyle = [bg: string, fg: string, dot: string, highlight: string];

export const PERK_STYLE: Record<string, AwardTierStyle> = {
  GOLD: ["#f3e7c9", "#8a6a1f", "#c9a13d", "#eed591"],
  SILVER: ["#eceae6", "#6f6d68", "#a9a49a", "#dfdcd5"],
  BRONZE: ["#f0e0d3", "#8a5f3a", "#b57f4e", "#dfb389"],
  GREEN: ["#e2ebdf", "#5a7a55", "#7d9c77", "#b3cbae"],
  RED: ["#fbe3dd", "#bb3a22", "#b56a5c", "#d99a8c"],
};

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function formatDateTime(d: Date | string | null): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(d: Date | string | null): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function orderLabel(number: number): string {
  return `№${number}`;
}

/** Piece-rate pay per cut/sewn item, in base currency (₴). Demo constants — a real deployment would read these from a rates table. */
export const CUTTER_RATE_PER_ITEM = 60;
export const SEWER_RATE_PER_ITEM = 150;

const RU_MONTHS_SHORT = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function monthLabel(month: number): string {
  return RU_MONTHS_SHORT[month - 1] ?? String(month);
}

export const RU_MONTHS_FULL = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export const BASE_EXPENSE_CATEGORIES = [
  "Зарплаты",
  "Ткани и фурнитура",
  "Почта и логистика",
  "Реклама",
  "Аренда",
  "Прочее",
];
