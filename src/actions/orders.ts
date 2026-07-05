"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

const itemSchema = z.object({
  productId: z.string().nullable().optional(),
  productName: z.string().min(1),
  size: z.string().min(1),
  qty: z.number().int().min(1),
  priceAtOrder: z.number().int().min(0),
});

const orderSchema = z.object({
  clientId: z.string().min(1),
  phone: z.string().min(1),
  channel: z.enum(["INSTAGRAM", "SITE", "OFFLINE"]),
  status: z.enum(["NEW", "PAID", "SHIPPED", "DELIVERED", "RETURNED"]),
  sum: z.number().int().min(0),
  measurements: z.string().optional().nullable(),
  payMethod: z.string().optional().nullable(),
  payTo: z.string().optional().nullable(),
  shipOperator: z.string().optional().nullable(),
  shipDestination: z.string().optional().nullable(),
  trackNumber: z.string().optional().nullable(),
  shipStatus: z.string().optional().nullable(),
  managerId: z.string().optional().nullable(),
  cutterId: z.string().optional().nullable(),
  sewerId: z.string().optional().nullable(),
  takenAt: z.string().optional().nullable(),
  dueDays: z.number().int().min(1),
  items: z.array(itemSchema).min(1),
});

export type OrderInput = z.infer<typeof orderSchema>;

export async function createOrder(input: OrderInput) {
  await requireSection("orders");
  const data = orderSchema.parse(input);
  const client = await prisma.client.findUniqueOrThrow({ where: { id: data.clientId } });

  const last = await prisma.order.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const number = (last?.number ?? 1000) + 1;

  await prisma.order.create({
    data: {
      number,
      clientId: data.clientId,
      clientName: client.name,
      phone: data.phone,
      channel: data.channel,
      status: data.status,
      sum: data.sum,
      measurements: data.measurements || null,
      payMethod: data.payMethod || null,
      payTo: data.payTo || null,
      shipOperator: data.shipOperator || null,
      shipDestination: data.shipDestination || null,
      trackNumber: data.trackNumber || null,
      shipStatus: data.shipStatus || null,
      managerId: data.managerId || null,
      cutterId: data.cutterId || null,
      sewerId: data.sewerId || null,
      takenAt: data.takenAt ? new Date(data.takenAt) : null,
      dueDays: data.dueDays,
      items: {
        create: data.items.map((i) => ({
          productId: i.productId || null,
          productName: i.productName,
          size: i.size,
          qty: i.qty,
          priceAtOrder: i.priceAtOrder,
        })),
      },
    },
  });

  revalidatePath("/orders");
  revalidatePath("/dashboard");
  revalidatePath("/cutting");
  revalidatePath("/sewers");
}

export async function updateOrder(id: string, input: OrderInput) {
  await requireSection("orders");
  const data = orderSchema.parse(input);
  const client = await prisma.client.findUniqueOrThrow({ where: { id: data.clientId } });

  await prisma.$transaction([
    prisma.orderItem.deleteMany({ where: { orderId: id } }),
    prisma.order.update({
      where: { id },
      data: {
        clientId: data.clientId,
        clientName: client.name,
        phone: data.phone,
        channel: data.channel,
        status: data.status,
        sum: data.sum,
        measurements: data.measurements || null,
        payMethod: data.payMethod || null,
        payTo: data.payTo || null,
        shipOperator: data.shipOperator || null,
        shipDestination: data.shipDestination || null,
        trackNumber: data.trackNumber || null,
        shipStatus: data.shipStatus || null,
        managerId: data.managerId || null,
        cutterId: data.cutterId || null,
        sewerId: data.sewerId || null,
        takenAt: data.takenAt ? new Date(data.takenAt) : null,
        dueDays: data.dueDays,
        deliveredAt: data.status === "DELIVERED" ? new Date() : undefined,
        items: {
          create: data.items.map((i) => ({
            productId: i.productId || null,
            productName: i.productName,
            size: i.size,
            qty: i.qty,
            priceAtOrder: i.priceAtOrder,
          })),
        },
      },
    }),
  ]);

  revalidatePath("/orders");
  revalidatePath("/dashboard");
  revalidatePath("/cutting");
  revalidatePath("/sewers");
}
