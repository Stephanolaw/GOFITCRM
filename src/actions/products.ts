"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

const productSchema = z.object({
  name: z.string().min(1),
  category: z.enum(["SPORT", "CASUAL"]),
  sizesLabel: z.string().min(1),
  price: z.number().int().min(0),
  stock: z.number().int().min(0),
  photo: z.string().nullable().optional(),
  fabric: z.string().min(1),
  fabricUse: z.string().min(1),
  sewTime: z.string().min(1),
  cutterId: z.string().nullable().optional(),
  sizeChartCols: z.array(z.string()).optional(),
  sizeChartRows: z.array(z.array(z.string())).optional(),
});

export type ProductInput = z.infer<typeof productSchema>;

export async function createProduct(input: ProductInput) {
  await requireSection("products");
  const data = productSchema.parse(input);
  await prisma.product.create({
    data: {
      name: data.name,
      category: data.category,
      sizesLabel: data.sizesLabel,
      price: data.price,
      stock: data.stock,
      photo: data.photo || null,
      fabric: data.fabric,
      fabricUse: data.fabricUse,
      sewTime: data.sewTime,
      cutterId: data.cutterId || null,
      sizeChartCols: data.sizeChartCols ? JSON.stringify(data.sizeChartCols) : null,
      sizeChartRows: data.sizeChartRows ? JSON.stringify(data.sizeChartRows) : null,
    },
  });
  revalidatePath("/products");
}

export async function updateProduct(id: string, input: ProductInput) {
  await requireSection("products");
  const data = productSchema.parse(input);
  await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      category: data.category,
      sizesLabel: data.sizesLabel,
      price: data.price,
      stock: data.stock,
      photo: data.photo || null,
      fabric: data.fabric,
      fabricUse: data.fabricUse,
      sewTime: data.sewTime,
      cutterId: data.cutterId || null,
      sizeChartCols: data.sizeChartCols ? JSON.stringify(data.sizeChartCols) : null,
      sizeChartRows: data.sizeChartRows ? JSON.stringify(data.sizeChartRows) : null,
    },
  });
  revalidatePath("/products");
}

const customOrderSchema = z.object({
  productId: z.string(),
  clientName: z.string().min(1),
  phone: z.string().min(1),
  bust: z.string().optional(),
  waist: z.string().optional(),
  hips: z.string().optional(),
  height: z.string().optional(),
  wishes: z.string().optional(),
});

export type CustomOrderInput = z.infer<typeof customOrderSchema>;

export async function createCustomOrder(input: CustomOrderInput) {
  await requireSection("products");
  const data = customOrderSchema.parse(input);
  const product = await prisma.product.findUniqueOrThrow({ where: { id: data.productId } });

  let client = await prisma.client.findFirst({ where: { phone: data.phone } });
  if (!client) {
    client = await prisma.client.create({
      data: { name: data.clientName, phone: data.phone, segment: "NEW", channel: "OFFLINE" },
    });
  }

  const last = await prisma.order.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const number = (last?.number ?? 1000) + 1;
  const price = Math.round(product.price * 1.2);
  const measurements = [
    data.bust && `ОГ ${data.bust}`,
    data.waist && `ОТ ${data.waist}`,
    data.hips && `ОБ ${data.hips}`,
    data.height && `рост ${data.height}`,
    data.wishes && `Пожелания: ${data.wishes}`,
  ]
    .filter(Boolean)
    .join(" · ");

  await prisma.order.create({
    data: {
      number,
      clientId: client.id,
      clientName: client.name,
      phone: client.phone,
      channel: client.channel,
      status: "PAID",
      sum: price,
      measurements,
      dueDays: 14,
      isCustom: true,
      items: {
        create: [{ productId: product.id, productName: `${product.name} (индивидуальный пошив)`, size: "Индивидуальный", qty: 1, priceAtOrder: price }],
      },
    },
  });

  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/cutting");
}
