import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isSectionAllowed, type Section } from "@/lib/roles";
import type { Role } from "@/generated/prisma/enums";

export async function requireSection(section: Section): Promise<{ userId: string; name: string; role: Role }> {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isSectionAllowed(section, session.user.role)) redirect("/");
  return { userId: session.user.id, name: session.user.name, role: session.user.role };
}
