import { prisma } from "@/lib/prisma";
import { workdaysLeft, SEWER_RATE_PER_ITEM } from "@/lib/business";

export type Badge = { label: string; tier: "GOLD" | "SILVER" | "BRONZE" | "GREEN"; glyph: string; count: number };

const BADGE_META: Record<string, { tier: Badge["tier"]; glyph: string }> = {
  "Топ дня": { tier: "BRONZE", glyph: "★" },
  "Топ недели": { tier: "SILVER", glyph: "★" },
  "Топ месяца": { tier: "GOLD", glyph: "★" },
  "Топ года": { tier: "GOLD", glyph: "★" },
  "Раньше всех": { tier: "BRONZE", glyph: "»" },
  "Без единого срыва": { tier: "GREEN", glyph: "✓" },
  "Без возвратов": { tier: "GREEN", glyph: "✓" },
  "Без брака": { tier: "GREEN", glyph: "✓" },
};

function startOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day; // Monday as start
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate());
}

export async function computeSewerBoard() {
  const now = new Date();
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startWeek = startOfWeek(now);
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startYear = new Date(now.getFullYear(), 0, 1);
  const daysElapsedInMonth = now.getDate();

  const sewers = await prisma.employee.findMany({ where: { role: "SEWER" }, orderBy: { name: "asc" } });

  const historicalAwards = await prisma.awardEntry.groupBy({
    by: ["employeeId", "label"],
    _count: { _all: true },
  });
  const historyCount = new Map<string, number>();
  for (const h of historicalAwards) historyCount.set(`${h.employeeId}::${h.label}`, h._count._all);

  const perSewer = await Promise.all(
    sewers.map(async (s) => {
      const [doneToday, doneWeek, doneMonth, doneYear, inWorkNow, returnsMonth, defectsMonth] = await Promise.all([
        prisma.order.count({ where: { sewerId: s.id, status: "DELIVERED", deliveredAt: { gte: startDay } } }),
        prisma.order.count({ where: { sewerId: s.id, status: "DELIVERED", deliveredAt: { gte: startWeek } } }),
        prisma.order.count({ where: { sewerId: s.id, status: "DELIVERED", deliveredAt: { gte: startMonth } } }),
        prisma.order.count({ where: { sewerId: s.id, status: "DELIVERED", deliveredAt: { gte: startYear } } }),
        prisma.order.count({ where: { sewerId: s.id, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } } }),
        prisma.order.count({ where: { sewerId: s.id, status: "RETURNED", orderDate: { gte: startMonth } } }),
        prisma.order.count({ where: { sewerId: s.id, defect: true, orderDate: { gte: startMonth } } }),
      ]);

      const monthOrders = await prisma.order.findMany({
        where: { sewerId: s.id, status: "DELIVERED", deliveredAt: { gte: startMonth } },
        include: { items: { include: { product: true } } },
      });

      let hoursMonth = 0;
      let leadSum = 0;
      let onTimeAll = true;
      for (const o of monthOrders) {
        for (const it of o.items) {
          const hrs = parseFloat((it.product?.sewTime ?? "0").replace(",", "."));
          if (!Number.isNaN(hrs)) hoursMonth += hrs * it.qty;
        }
        if (o.takenAt && o.deliveredAt) {
          const due = new Date(o.takenAt);
          due.setDate(due.getDate() + o.dueDays);
          const lead = workdaysLeft(due, o.deliveredAt);
          leadSum += lead;
          if (lead < 0) onTimeAll = false;
        }
      }
      const avgLead = monthOrders.length > 0 ? leadSum / monthOrders.length : -Infinity;

      const overdueNow = await prisma.order.findMany({
        where: { sewerId: s.id, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } },
        select: { takenAt: true, dueDays: true },
      });
      const overdueCount = overdueNow.filter((o) => {
        if (!o.takenAt) return false;
        const due = new Date(o.takenAt);
        due.setDate(due.getDate() + o.dueDays);
        return workdaysLeft(due) < 0;
      }).length;

      return {
        id: s.id,
        name: s.name,
        doneToday,
        doneWeek,
        doneMonth,
        doneYear,
        hoursMonth: Math.round(hoursMonth * 10) / 10,
        avgPerDay: daysElapsedInMonth > 0 ? Math.round((hoursMonth / daysElapsedInMonth) * 10) / 10 : 0,
        inWorkNow,
        overdueCount,
        avgLead,
        hasReturnFreeMonth: returnsMonth === 0 && doneMonth > 0,
        hasDefectFreeMonth: defectsMonth === 0 && doneMonth > 0,
        hasNoMissMonth: onTimeAll && doneMonth > 0,
        payout: doneMonth * SEWER_RATE_PER_ITEM,
      };
    })
  );

  function topScorers(metric: (s: (typeof perSewer)[number]) => number) {
    const max = Math.max(...perSewer.map(metric));
    if (max <= 0) return new Set<string>();
    return new Set(perSewer.filter((s) => metric(s) === max).map((s) => s.id));
  }

  const topDay = topScorers((s) => s.doneToday);
  const topWeek = topScorers((s) => s.doneWeek);
  const topMonth = topScorers((s) => s.doneMonth);
  const topYear = topScorers((s) => s.doneYear);
  const maxLead = Math.max(...perSewer.map((s) => (s.doneMonth > 0 ? s.avgLead : -Infinity)));
  const earliestIds = new Set(
    maxLead > -Infinity ? perSewer.filter((s) => s.doneMonth > 0 && s.avgLead === maxLead).map((s) => s.id) : []
  );

  return perSewer.map((s) => {
    const liveLabels: string[] = [];
    if (topDay.has(s.id)) liveLabels.push("Топ дня");
    if (topWeek.has(s.id)) liveLabels.push("Топ недели");
    if (topMonth.has(s.id)) liveLabels.push("Топ месяца");
    if (topYear.has(s.id)) liveLabels.push("Топ года");
    if (earliestIds.has(s.id)) liveLabels.push("Раньше всех");
    if (s.hasNoMissMonth) liveLabels.push("Без единого срыва");
    if (s.hasReturnFreeMonth) liveLabels.push("Без возвратов");
    if (s.hasDefectFreeMonth) liveLabels.push("Без брака");

    const historicalLabelsForSewer = [...historyCount.keys()]
      .filter((k) => k.startsWith(`${s.id}::`))
      .map((k) => k.split("::")[1])
      .filter((label) => label in BADGE_META); // exclude negative history-only labels (Возврат/Срыв срока/Брак) from medallions

    const labelSet = new Set([...liveLabels, ...historicalLabelsForSewer]);

    const badges: Badge[] = [...labelSet].map((label) => {
      const meta = BADGE_META[label];
      const hist = historyCount.get(`${s.id}::${label}`) ?? 0;
      const count = liveLabels.includes(label) ? Math.max(hist, 1) : hist;
      return { label, tier: meta.tier, glyph: meta.glyph, count };
    });

    return { ...s, badges };
  });
}

export type SewerBoardEntry = Awaited<ReturnType<typeof computeSewerBoard>>[number];
