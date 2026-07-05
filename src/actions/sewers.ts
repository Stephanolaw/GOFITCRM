"use server";

import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { dueInfo } from "@/lib/business";

export type Period = "day" | "week" | "month" | "year";

function startOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate());
}

export async function getSewerDetail(employeeId: string, period: Period, month: number, year: number) {
  await requireSection("sewers");

  const now = new Date();
  let start: Date;
  let end: Date;
  if (period === "day") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  } else if (period === "week") {
    start = startOfWeek(now);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  } else if (period === "month") {
    start = new Date(year, month - 1, 1);
    end = new Date(year, month, 1);
  } else {
    start = new Date(year, 0, 1);
    end = new Date(year + 1, 0, 1);
  }

  const [periodOrders, queue, history, availableYears] = await Promise.all([
    prisma.order.findMany({
      where: { sewerId: employeeId, status: "DELIVERED", deliveredAt: { gte: start, lt: end } },
      orderBy: { deliveredAt: "desc" },
      include: { items: true },
    }),
    prisma.order.findMany({
      where: { sewerId: employeeId, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } },
      include: { items: true },
      orderBy: { queuePos: "asc" },
    }),
    prisma.awardEntry.findMany({ where: { employeeId }, orderBy: { when: "desc" } }),
    prisma.order.findMany({
      where: { sewerId: employeeId, status: "DELIVERED" },
      distinct: ["orderDate"],
      select: { orderDate: true },
    }),
  ]);

  const years = [...new Set(availableYears.map((o) => o.orderDate.getFullYear()))].sort((a, b) => b - a);

  return {
    periodOrders: periodOrders.map((o) => ({
      id: o.id,
      number: o.number,
      clientName: o.clientName,
      sum: o.sum,
      deliveredAt: o.deliveredAt ? o.deliveredAt.toISOString() : null,
      items: o.items.map((i) => `${i.productName} (${i.size})`).join(", "),
    })),
    queue: queue.map((o) => {
      const due = dueInfo(o.takenAt, o.dueDays);
      return {
        id: o.id,
        number: o.number,
        clientName: o.clientName,
        items: o.items.map((i) => `${i.productName} (${i.size})`).join(", "),
        dueLabel: due.label,
        dueBg: due.bg,
        dueFg: due.fg,
      };
    }),
    history: history.map((h) => ({
      id: h.id,
      when: h.when.toISOString(),
      label: h.label,
      tier: h.tier,
      glyph: h.glyph,
      note: h.note,
    })),
    availableYears: years.length ? years : [now.getFullYear()],
  };
}
