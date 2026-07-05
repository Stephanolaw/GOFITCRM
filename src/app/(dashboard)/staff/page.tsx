import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { StaffScreen } from "@/components/staff/staff-screen";

export default async function StaffPage() {
  await requireSection("staff");

  const employees = await prisma.employee.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Сотрудники" />
      <StaffScreen
        employees={employees.map((e) => ({
          id: e.id,
          name: e.name,
          role: e.role,
          email: e.email,
          birth: e.birth,
          phone: e.phone,
          passport: e.passport,
          address: e.address,
        }))}
      />
    </div>
  );
}
