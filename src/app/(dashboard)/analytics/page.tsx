import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { Card, Eyebrow } from "@/components/ui/card";
import { Money } from "@/components/currency/money";
import { CHANNEL_LABEL, monthLabel } from "@/lib/business";

const CHANNEL_COLORS = ["#c2472e", "#8a713f", "#5a7a55"];
const CATEGORY_COLORS = ["#c2472e", "#8a713f", "#5a7a55", "#8b8b82", "#a3564a", "#6f6d68"];

export default async function AnalyticsPage() {
  await requireSection("analytics");

  const now = new Date();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [channelGroups, monthItems, expenseGroups] = await Promise.all([
    prisma.order.groupBy({
      by: ["channel"],
      where: { orderDate: { gte: startMonth, lt: endMonth }, status: { not: "RETURNED" } },
      _sum: { sum: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { orderDate: { gte: startMonth, lt: endMonth }, status: { not: "RETURNED" } } },
      include: { product: true },
    }),
    prisma.expense.groupBy({
      by: ["category"],
      where: { year: now.getFullYear(), month: now.getMonth() + 1 },
      _sum: { sum: true },
    }),
  ]);

  const channelTotal = channelGroups.reduce((a, c) => a + (c._sum.sum ?? 0), 0) || 1;
  const channels = channelGroups
    .map((c) => ({ label: CHANNEL_LABEL[c.channel], sum: c._sum.sum ?? 0 }))
    .sort((a, b) => b.sum - a.sum);

  const productAgg = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const it of monthItems) {
    const key = it.productId ?? it.productName;
    const cur = productAgg.get(key) ?? { name: it.productName, qty: 0, revenue: 0 };
    cur.qty += it.qty;
    cur.revenue += it.qty * it.priceAtOrder;
    productAgg.set(key, cur);
  }
  const topProducts = [...productAgg.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const expenseTotal = expenseGroups.reduce((a, e) => a + (e._sum.sum ?? 0), 0) || 1;
  const expenseBreakdown = expenseGroups
    .map((e) => ({ category: e.category, sum: e._sum.sum ?? 0 }))
    .sort((a, b) => b.sum - a.sum);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Аналитика" />
      <div className="text-xs text-muted -mt-2">Данные за {monthLabel(now.getMonth() + 1)} {now.getFullYear()}</div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        <Card>
          <Eyebrow>Выручка по каналам</Eyebrow>
          <div className="flex flex-col gap-3.5 mt-5">
            {channels.map((c, i) => (
              <div key={c.label} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[13px]">
                  <span>{c.label}</span>
                  <span className="font-serif">
                    <Money amount={c.sum} />
                  </span>
                </div>
                <div className="h-2 rounded-full bg-row overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(c.sum / channelTotal) * 100}%`, background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
            {channels.length === 0 && <div className="text-sm text-muted">Нет данных за месяц</div>}
          </div>
        </Card>

        <Card>
          <Eyebrow>Топ-товары месяца</Eyebrow>
          <div className="flex flex-col mt-4">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3.5 py-2.5 border-b border-row last:border-b-0 text-[13px]">
                <span className="font-serif text-lg text-accent w-6">{i + 1}</span>
                <span className="flex-1 font-bold">{p.name}</span>
                <span className="text-muted w-16 text-right">{p.qty} шт.</span>
                <span className="font-serif w-24 text-right">
                  <Money amount={p.revenue} />
                </span>
              </div>
            ))}
            {topProducts.length === 0 && <div className="text-sm text-muted">Нет продаж за месяц</div>}
          </div>
        </Card>

        <Card>
          <Eyebrow>Структура расходов</Eyebrow>
          <div className="flex flex-col mt-4">
            {expenseBreakdown.map((e, i) => (
              <div key={e.category} className="flex items-center gap-3 py-2.5 border-b border-row last:border-b-0 text-[13px]">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                <span className="flex-1">{e.category}</span>
                <span className="text-muted w-12 text-right">{Math.round((e.sum / expenseTotal) * 100)}%</span>
                <span className="font-serif w-24 text-right">
                  <Money amount={e.sum} />
                </span>
              </div>
            ))}
            <div className="flex items-center gap-3 pt-3 mt-1 border-t border-border-strong text-[13px] font-bold">
              <span className="flex-1">Итого</span>
              <span className="font-serif w-24 text-right ml-auto">
                <Money amount={expenseTotal} />
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
