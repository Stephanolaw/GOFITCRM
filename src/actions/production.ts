"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { isSectionAllowed } from "@/lib/roles";
import { redirect } from "next/navigation";

async function requireProductionAccess() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = session.user.role;
  const allowed = isSectionAllowed("orders", role) || isSectionAllowed("cutting", role) || isSectionAllowed("sewers", role);
  if (!allowed) redirect("/");
  return session.user;
}

function revalidateProduction() {
  revalidatePath("/orders");
  revalidatePath("/cutting");
  revalidatePath("/sewers");
  revalidatePath("/dashboard");
}

async function leastBusyEmployeeId(role: "CUTTER" | "SEWER"): Promise<string> {
  const employees = await prisma.employee.findMany({ where: { role }, select: { id: true } });
  const loads = await Promise.all(
    employees.map(async (e) => {
      const count = await prisma.order.count({
        where:
          role === "CUTTER"
            ? { cutterId: e.id, cutDone: false }
            : { sewerId: e.id, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } },
      });
      return { id: e.id, count };
    })
  );
  loads.sort((a, b) => a.count - b.count);
  return loads[0].id;
}

export async function assignCutter(orderId: string) {
  const user = await requireProductionAccess();
  const cutterId = user.role === "CUTTER" ? user.id : await leastBusyEmployeeId("CUTTER");
  await prisma.order.update({ where: { id: orderId }, data: { cutterId } });
  revalidateProduction();
}

export async function completeCutting(orderId: string) {
  await requireProductionAccess();
  await prisma.order.update({ where: { id: orderId }, data: { cutDone: true, cutDoneAt: new Date() } });
  revalidateProduction();
}

export async function assignSewer(orderId: string) {
  const user = await requireProductionAccess();
  const sewerId = user.role === "SEWER" ? user.id : await leastBusyEmployeeId("SEWER");
  const maxPos = await prisma.order.aggregate({ _max: { queuePos: true } });
  await prisma.order.update({
    where: { id: orderId },
    data: { sewerId, takenAt: new Date(), queuePos: (maxPos._max.queuePos ?? 0) + 1 },
  });
  revalidateProduction();
}

export async function moveQueue(orderId: string, direction: "up" | "down") {
  await requireProductionAccess();
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  const queue = await prisma.order.findMany({
    where: { sewerId: { not: null }, status: { notIn: ["SHIPPED", "DELIVERED", "RETURNED"] } },
    orderBy: { queuePos: "asc" },
  });
  const idx = queue.findIndex((o) => o.id === orderId);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx === -1 || swapIdx < 0 || swapIdx >= queue.length) return;
  const other = queue[swapIdx];
  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { queuePos: other.queuePos } }),
    prisma.order.update({ where: { id: other.id }, data: { queuePos: order.queuePos } }),
  ]);
  revalidateProduction();
}

export async function markShipped(orderId: string) {
  await requireProductionAccess();
  await prisma.order.update({ where: { id: orderId }, data: { status: "SHIPPED" } });
  revalidateProduction();
}

export async function markDelivered(orderId: string) {
  await requireProductionAccess();
  await prisma.order.update({ where: { id: orderId }, data: { status: "DELIVERED", deliveredAt: new Date() } });
  revalidateProduction();
}
