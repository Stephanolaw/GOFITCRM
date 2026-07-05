import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { DashboardScreen } from "@/components/dashboard/dashboard-screen";
import { CHANNEL_LABEL, monthLabel, ORDER_STATUS_LABEL } from "@/lib/business";

async function monthTotals(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  const [orders, expenses] = await Promise.all([
    prisma.order.findMany({
      where: { orderDate: { gte: start, lt: end }, status: { not: "RETURNED" } },
      select: { sum: true },
    }),
    prisma.expense.aggregate({
      where: { year, month },
      _sum: { sum: true },
    }),
  ]);
  const revenue = orders.reduce((acc, o) => acc + o.sum, 0);
  const expenseTotal = expenses._sum.sum ?? 0;
  return { revenue, expenseTotal, profit: revenue - expenseTotal, orderCount: orders.length };
}

function delta(current: number, previous: number): { text: string; positive: boolean } {
  if (previous === 0) return { text: current > 0 ? "новый показатель" : "0%", positive: current >= 0 };
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  const sign = pct >= 0 ? "+" : "";
  return { text: `${sign}${pct.toFixed(1)}%`, positive: pct >= 0 };
}

export default async function DashboardPage() {
  await requireSection("dashboard");

  const now = new Date();
  const year = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  const prevMonthDate = new Date(year, curMonth - 2, 1);

  const [current, previous] = await Promise.all([
    monthTotals(year, curMonth),
    monthTotals(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1),
  ]);

  // Last 6 months for the bar chart
  const monthsBack = 6;
  const monthTotalsList = await Promise.all(
    Array.from({ length: monthsBack }, (_, i) => {
      const d = new Date(year, curMonth - 1 - (monthsBack - 1 - i), 1);
      return monthTotals(d.getFullYear(), d.getMonth() + 1).then((t) => ({
        label: monthLabel(d.getMonth() + 1),
        revenue: t.revenue,
        isCurrent: d.getMonth() + 1 === curMonth && d.getFullYear() === year,
      }));
    })
  );
  const maxRevenue = Math.max(...monthTotalsList.map((m) => m.revenue), 1);

  const channelCounts = await prisma.order.groupBy({
    by: ["channel"],
    _count: { _all: true },
  });
  const totalOrders = channelCounts.reduce((acc, c) => acc + c._count._all, 0) || 1;

  const recentOrdersRaw = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 4,
    select: { number: true, clientName: true, channel: true, sum: true, status: true },
  });

  const revenueDelta = delta(current.revenue, previous.revenue);
  const expenseDelta = delta(current.expenseTotal, previous.expenseTotal);
  const profitDelta = delta(current.profit, previous.profit);
  const orderDelta = delta(current.orderCount, previous.orderCount);

  return (
    <div className="flex flex-col gap-6.5 animate-fade-in">
      <SectionHeader title="Дашборд" />
      <DashboardScreen
        monthLabel={monthLabel(curMonth)}
        kpis={[
          { label: "Доход", value: current.revenue, delta: revenueDelta },
          { label: "Расходы", value: current.expenseTotal, delta: expenseDelta },
          { label: "Чистая прибыль", value: current.profit, delta: profitDelta },
          { label: `Заказы · ${monthLabel(curMonth)}`, value: current.orderCount, delta: orderDelta, isCount: true },
        ]}
        months={monthTotalsList.map((m) => ({ label: m.label, revenue: m.revenue, isCurrent: m.isCurrent, maxRevenue }))}
        channels={channelCounts.map((c) => ({
          label: CHANNEL_LABEL[c.channel],
          share: Math.round((c._count._all / totalOrders) * 100),
        }))}
        totalOrders={totalOrders}
        recentOrders={recentOrdersRaw.map((o) => ({
          number: o.number,
          client: o.clientName,
          channel: CHANNEL_LABEL[o.channel],
          sum: o.sum,
          status: ORDER_STATUS_LABEL[o.status],
          statusRaw: o.status,
        }))}
      />
    </div>
  );
}
