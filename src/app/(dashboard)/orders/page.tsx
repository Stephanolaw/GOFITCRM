import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { OrdersScreen } from "@/components/orders/orders-screen";
import { canEditForRole } from "@/lib/roles";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string; open?: string }>;
}) {
  const { role, userId } = await requireSection("orders");
  const { client, open } = await searchParams;

  const [orders, employees, products, clients] = await Promise.all([
    prisma.order.findMany({
      orderBy: { orderDate: "desc" },
      include: { items: true, cutter: true, sewer: true, manager: true, client: true },
    }),
    prisma.employee.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Заказы" />
      <OrdersScreen
        canEdit={canEditForRole(role)}
        role={role}
        currentUserId={userId}
        initialClientFilter={client ?? null}
        initialOpenNumber={open ? Number(open) : null}
        orders={orders.map((o) => ({
          id: o.id,
          number: o.number,
          clientId: o.clientId,
          clientName: o.clientName,
          phone: o.phone,
          channel: o.channel,
          status: o.status,
          orderDate: o.orderDate.toISOString(),
          sum: o.sum,
          measurements: o.measurements,
          payMethod: o.payMethod,
          payTo: o.payTo,
          shipOperator: o.shipOperator,
          shipDestination: o.shipDestination,
          trackNumber: o.trackNumber,
          shipStatus: o.shipStatus,
          managerId: o.managerId,
          managerName: o.manager?.name ?? null,
          cutterId: o.cutterId,
          cutterName: o.cutter?.name ?? null,
          cutDone: o.cutDone,
          sewerId: o.sewerId,
          sewerName: o.sewer?.name ?? null,
          takenAt: o.takenAt ? o.takenAt.toISOString() : null,
          dueDays: o.dueDays,
          queuePos: o.queuePos,
          items: o.items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            size: i.size,
            qty: i.qty,
            priceAtOrder: i.priceAtOrder,
          })),
        }))}
        employees={{
          managers: employees.filter((e) => e.role === "ADMIN" || e.role === "MANAGER").map((e) => ({ id: e.id, name: e.name })),
          cutters: employees.filter((e) => e.role === "CUTTER").map((e) => ({ id: e.id, name: e.name })),
          sewers: employees.filter((e) => e.role === "SEWER").map((e) => ({ id: e.id, name: e.name })),
        }}
        products={products.map((p) => ({ id: p.id, name: p.name, price: p.price, sizesLabel: p.sizesLabel }))}
        clients={clients.map((c) => ({ id: c.id, name: c.name, phone: c.phone }))}
      />
    </div>
  );
}
