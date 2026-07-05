import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { ExpensesScreen } from "@/components/expenses/expenses-screen";

export default async function ExpensesPage() {
  await requireSection("expenses");

  const expenses = await prisma.expense.findMany({ orderBy: [{ year: "desc" }, { month: "desc" }] });

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Расходы" />
      <ExpensesScreen
        expenses={expenses.map((e) => ({
          id: e.id,
          year: e.year,
          month: e.month,
          category: e.category,
          description: e.description,
          sum: e.sum,
        }))}
      />
    </div>
  );
}
