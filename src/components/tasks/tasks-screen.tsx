"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { createTask, toggleTask } from "@/actions/tasks";

type Task = { id: string; title: string; assignee: string; dueLabel: string; urgent: boolean; done: boolean };

export function TasksScreen({ tasks }: { tasks: Task[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [pending, startTransition] = useTransition();

  function add() {
    if (!title.trim()) return;
    startTransition(async () => {
      await createTask(title.trim());
      setTitle("");
      router.refresh();
    });
  }

  function toggle(id: string, done: boolean) {
    startTransition(async () => {
      await toggleTask(id, done);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-3">
        <input
          placeholder="Новая задача…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          className="flex-1 px-0.5 py-3 border-0 border-b border-border-strong bg-transparent font-sans text-sm outline-none text-ink"
        />
        <button
          onClick={add}
          disabled={pending}
          className="border-0 cursor-pointer rounded-[10px] px-5 bg-ink text-paper font-sans text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-accent transition-colors"
        >
          Добавить
        </button>
      </div>

      <Card padding="px-6 py-1.5">
        {tasks.map((t) => (
          <div key={t.id} className="flex items-center gap-4 py-3.5 border-b border-row last:border-b-0">
            <button
              onClick={() => toggle(t.id, !t.done)}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer shrink-0 flex items-center justify-center text-xs font-bold ${
                t.done ? "bg-ink border-ink text-paper" : "border-border-strong bg-transparent text-transparent"
              }`}
            >
              ✓
            </button>
            <div className="flex-1">
              <div className={`text-sm ${t.done ? "line-through text-muted" : ""}`}>{t.title}</div>
              <div className="text-xs text-muted mt-0.5">{t.assignee}</div>
            </div>
            <div className={`text-xs ${t.urgent && !t.done ? "text-danger font-bold" : "text-faint"}`}>{t.dueLabel}</div>
          </div>
        ))}
        {tasks.length === 0 && <div className="py-8 text-center text-muted text-sm">Задач нет</div>}
      </Card>
    </div>
  );
}
