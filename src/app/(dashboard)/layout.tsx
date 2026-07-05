import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Shell, type NavItem } from "@/components/shell/shell";
import { ROLE_META, SECTION_META, sectionLabelForRole } from "@/lib/roles";
import { initials } from "@/lib/business";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = session.user.role;
  const meta = ROLE_META[role];

  const navItems: NavItem[] = meta.allowed.map((section) => ({
    href: SECTION_META[section].href,
    label: sectionLabelForRole(section, role),
  }));

  return (
    <Shell
      navItems={navItems}
      userName={session.user.name}
      roleLabel={meta.label}
      roleInitial={initials(session.user.name)}
    >
      {children}
    </Shell>
  );
}
