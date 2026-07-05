import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { CuttingScreen } from "@/components/cutting/cutting-screen";
import { CUTTER_RATE_PER_ITEM } from "@/lib/business";

export default async function CuttingPage() {
  const { role } = await requireSection("cutting");

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysElapsedInMonth = now.getDate();

  const [cutters, unassigned, inProgress] = await Promise.all([
    prisma.employee.findMany({ where: { role: "CUTTER" }, orderBy: { name: "asc" } }),
    prisma.order.findMany({
      where: { cutDone: false, cutterId: null, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } },
      include: { items: true },
      orderBy: { orderDate: "asc" },
    }),
    prisma.order.findMany({
      where: { cutDone: false, cutterId: { not: null } },
      include: { items: true, cutter: true },
      orderBy: { orderDate: "asc" },
    }),
  ]);

  const cutterStats = await Promise.all(
    cutters.map(async (c) => {
      const [doneToday, doneMonth, inQueue] = await Promise.all([
        prisma.order.count({ where: { cutterId: c.id, cutDoneAt: { gte: startOfDay } } }),
        prisma.order.count({ where: { cutterId: c.id, cutDoneAt: { gte: startOfMonth } } }),
        prisma.order.count({ where: { cutterId: c.id, cutDone: false } }),
      ]);
      return {
        id: c.id,
        name: c.name,
        doneToday,
        doneMonth,
        avgPerDay: daysElapsedInMonth > 0 ? Math.round((doneMonth / daysElapsedInMonth) * 10) / 10 : 0,
        inQueue,
        payout: doneMonth * CUTTER_RATE_PER_ITEM,
      };
    })
  );

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Крой" />
      <CuttingScreen
        role={role}
        cutters={cutterStats}
        unassigned={unassigned.map((o) => ({
          id: o.id,
          number: o.number,
          clientName: o.clientName,
          measurements: o.measurements,
          dueDays: o.dueDays,
          items: o.items.map((i) => ({ productName: i.productName, size: i.size, qty: i.qty })),
        }))}
        inProgress={inProgress.map((o) => ({
          id: o.id,
          number: o.number,
          clientName: o.clientName,
          cutterName: o.cutter?.name ?? "",
          items: o.items.map((i) => ({ productName: i.productName, size: i.size, qty: i.qty })),
        }))}
      />
    </div>
  );
}
