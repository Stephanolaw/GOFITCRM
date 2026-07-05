"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

const clientSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  segment: z.enum(["VIP", "REGULAR", "NEW", "DORMANT"]),
  channel: z.enum(["INSTAGRAM", "SITE", "OFFLINE"]),
  favCategory: z.string().optional(),
});

export type ClientInput = z.infer<typeof clientSchema>;

export async function createClient(input: ClientInput) {
  await requireSection("clients");
  const data = clientSchema.parse(input);
  await prisma.client.create({ data });
  revalidatePath("/clients");
}

export async function updateClient(id: string, input: ClientInput) {
  await requireSection("clients");
  const data = clientSchema.parse(input);
  await prisma.client.update({ where: { id }, data });
  revalidatePath("/clients");
}
