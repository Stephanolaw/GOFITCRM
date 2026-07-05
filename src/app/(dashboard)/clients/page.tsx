import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { ClientsScreen } from "@/components/clients/clients-screen";
import { canEditForRole } from "@/lib/roles";

export default async function ClientsPage() {
  const { role } = await requireSection("clients");

  const [clients, stats] = await Promise.all([
    prisma.client.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.groupBy({
      by: ["clientId"],
      _count: { _all: true },
      _sum: { sum: true },
      _max: { orderDate: true },
    }),
  ]);

  const statsByClient = new Map(
    stats.map((s) => [s.clientId, { count: s._count._all, ltv: s._sum.sum ?? 0, last: s._max.orderDate }])
  );

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Клиенты" />
      <ClientsScreen
        canEdit={canEditForRole(role)}
        clients={clients.map((c) => {
          const s = statsByClient.get(c.id);
          return {
            id: c.id,
            name: c.name,
            phone: c.phone,
            segment: c.segment,
            channel: c.channel,
            favCategory: c.favCategory ?? "",
            ordersCount: s?.count ?? 0,
            ltv: s?.ltv ?? 0,
            lastOrder: s?.last ? s.last.toISOString() : null,
          };
        })}
      />
    </div>
  );
}
