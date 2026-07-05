"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { FUNNEL_STAGE_ORDER } from "@/lib/business";

const stageEnum = z.enum([
  "CONTACT",
  "CORRESPONDENCE",
  "PAYMENT",
  "CUTTING",
  "SEWING",
  "SHIPPING",
  "DELIVERY_CONTROL",
]);

const cardSchema = z.object({
  stage: stageEnum,
  clientName: z.string().min(1),
  phone: z.string().optional().nullable(),
  items: z.string().min(1),
  sum: z.number().int().min(0),
  channel: z.enum(["INSTAGRAM", "SITE", "OFFLINE"]),
});

export type FunnelCardInput = z.infer<typeof cardSchema>;

export async function createFunnelCard(input: FunnelCardInput) {
  await requireSection("funnel");
  const data = cardSchema.parse(input);
  await prisma.funnelCard.create({ data });
  revalidatePath("/funnel");
}

export async function updateFunnelCard(id: string, input: FunnelCardInput) {
  await requireSection("funnel");
  const data = cardSchema.parse(input);
  await prisma.funnelCard.update({ where: { id }, data });
  revalidatePath("/funnel");
}

export async function moveFunnelStage(id: string, direction: "back" | "forward") {
  await requireSection("funnel");
  const card = await prisma.funnelCard.findUniqueOrThrow({ where: { id } });
  const idx = FUNNEL_STAGE_ORDER.indexOf(card.stage as (typeof FUNNEL_STAGE_ORDER)[number]);
  const nextIdx = direction === "forward" ? idx + 1 : idx - 1;
  if (nextIdx < 0 || nextIdx >= FUNNEL_STAGE_ORDER.length) return;
  await prisma.funnelCard.update({ where: { id }, data: { stage: FUNNEL_STAGE_ORDER[nextIdx] } });
  revalidatePath("/funnel");
}
