"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";

const baseSchema = {
  name: z.string().min(1),
  role: z.enum(["ADMIN", "MANAGER", "SMM", "SEWER", "CUTTER"]),
  email: z.string().email(),
  birth: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  passport: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
};

const createSchema = z.object({ ...baseSchema, password: z.string().min(4) });
const updateSchema = z.object({ ...baseSchema, password: z.string().min(4).optional().or(z.literal("")) });

export type CreateEmployeeInput = z.infer<typeof createSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateSchema>;

export async function createEmployee(input: CreateEmployeeInput) {
  await requireSection("staff");
  const data = createSchema.parse(input);
  await prisma.employee.create({
    data: {
      name: data.name,
      role: data.role,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 10),
      birth: data.birth || null,
      phone: data.phone || null,
      passport: data.passport || null,
      address: data.address || null,
    },
  });
  revalidatePath("/staff");
}

export async function updateEmployee(id: string, input: UpdateEmployeeInput) {
  await requireSection("staff");
  const data = updateSchema.parse(input);
  await prisma.employee.update({
    where: { id },
    data: {
      name: data.name,
      role: data.role,
      email: data.email.toLowerCase(),
      ...(data.password ? { passwordHash: await bcrypt.hash(data.password, 10) } : {}),
      birth: data.birth || null,
      phone: data.phone || null,
      passport: data.passport || null,
      address: data.address || null,
    },
  });
  revalidatePath("/staff");
}

export async function deleteEmployee(id: string) {
  await requireSection("staff");
  await prisma.employee.delete({ where: { id } });
  revalidatePath("/staff");
}
