import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { firstAllowedSection, SECTION_META } from "@/lib/roles";

export default async function RootPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const section = firstAllowedSection(session.user.role);
  redirect(SECTION_META[section].href);
}
