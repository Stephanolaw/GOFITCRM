import { prisma } from "@/lib/prisma";
import { requireSection } from "@/lib/guard";
import { SectionHeader } from "@/components/shell/section-header";
import { TasksScreen } from "@/components/tasks/tasks-screen";

export default async function TasksPage() {
  await requireSection("tasks");

  const tasks = await prisma.task.findMany({ orderBy: [{ done: "asc" }, { createdAt: "desc" }] });

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <SectionHeader title="Задачи" />
      <TasksScreen
        tasks={tasks.map((t) => ({
          id: t.id,
          title: t.title,
          assignee: t.assignee,
          dueLabel: t.dueLabel,
          urgent: t.urgent,
          done: t.done,
        }))}
      />
    </div>
  );
}
