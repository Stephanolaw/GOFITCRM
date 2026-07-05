"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

const expenseSchema = z.object({
  category: z.string().min(1),
  description: z.string().min(1),
  sum: z.number().int().min(0),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;

export async function createExpense(input: ExpenseInput) {
  await requireSection("expenses");
  const data = expenseSchema.parse(input);
  await prisma.expense.create({ data });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export async function updateExpense(id: string, input: ExpenseInput) {
  await requireSection("expenses");
  const data = expenseSchema.parse(input);
  await prisma.expense.update({ where: { id }, data });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export async function deleteExpense(id: string) {
  await requireSection("expenses");
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}
