"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

export async function createTask(title: string) {
  const { name } = await requireSection("tasks");
  await prisma.task.create({ data: { title, assignee: name, dueLabel: "Без срока", urgent: false, done: false } });
  revalidatePath("/tasks");
}

export async function toggleTask(id: string, done: boolean) {
  await requireSection("tasks");
  await prisma.task.update({ where: { id }, data: { done } });
  revalidatePath("/tasks");
}
