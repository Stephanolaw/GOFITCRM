"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, DarkPanel, Eyebrow } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, FieldGrid } from "@/components/ui/field";
import { ShareBar } from "@/components/ui/charts";
import { Money } from "@/components/currency/money";
import { BASE_EXPENSE_CATEGORIES, monthLabel, RU_MONTHS_FULL } from "@/lib/business";
import { createExpense, updateExpense, deleteExpense, type ExpenseInput } from "@/actions/expenses";

type Expense = { id: string; year: number; month: number; category: string; description: string; sum: number };

const CATEGORY_COLORS = ["#c2472e", "#8a713f", "#5a7a55", "#8b8b82", "#a3564a", "#6f6d68", "#1b1916"];

export function ExpensesScreen({ expenses }: { expenses: Expense[] }) {
  const router = useRouter();
  const years = useMemo(() => [...new Set(expenses.map((e) => e.year))].sort((a, b) => b - a), [expenses]);
  const latest = expenses[0];
  const [year, setYear] = useState(latest?.year ?? new Date().getFullYear());
  const months = useMemo(
    () => [...new Set(expenses.filter((e) => e.year === year).map((e) => e.month))].sort((a, b) => a - b),
    [expenses, year]
  );
  const [month, setMonth] = useState(latest?.month ?? new Date().getMonth() + 1);
  const [form, setForm] = useState<ExpenseInput | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const categories = useMemo(
    () => [...new Set([...BASE_EXPENSE_CATEGORIES, ...expenses.map((e) => e.category)])],
    [expenses]
  );

  const filtered = expenses.filter((e) => e.year === year && e.month === month);
  const total = filtered.reduce((a, e) => a + e.sum, 0);
  const byCategory = categories
    .map((cat) => ({ cat, sum: filtered.filter((e) => e.category === cat).reduce((a, e) => a + e.sum, 0) }))
    .filter((c) => c.sum > 0)
    .sort((a, b) => b.sum - a.sum);

  function openNew() {
    setForm({ category: categories[0], description: "", sum: 0, month, year });
    setEditingId(null);
  }

  function openEdit(e: Expense) {
    setForm({ category: e.category, description: e.description, sum: e.sum, month: e.month, year: e.year });
    setEditingId(e.id);
  }

  function save() {
    if (!form) return;
    startTransition(async () => {
      if (editingId) await updateExpense(editingId, form);
      else await createExpense(form);
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  function remove() {
    if (!editingId) return;
    startTransition(async () => {
      await deleteExpense(editingId);
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex gap-6 flex-wrap items-center">
          <div className="flex gap-3">
            {years.map((y) => (
              <button
                key={y}
                onClick={() => setYear(y)}
                className={`border-0 cursor-pointer rounded-md py-1 bg-transparent font-sans text-sm font-extrabold border-b-2 ${
                  year === y ? "text-ink border-accent" : "text-inactive border-transparent"
                }`}
              >
                {y}
              </button>
            ))}
          </div>
          <div className="flex gap-3 flex-wrap">
            {months.map((m) => (
              <button
                key={m}
                onClick={() => setMonth(m)}
                className={`border-0 cursor-pointer rounded-full px-3 py-1.5 text-xs uppercase tracking-wide font-bold ${
                  month === m ? "bg-ink text-paper" : "bg-row text-muted"
                }`}
              >
                {monthLabel(m)}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={openNew}>+ Добавить расход</Button>
      </div>

      <DarkPanel className="px-9 py-8">
        <Eyebrow>
          Расходы · {monthLabel(month)} {year}
        </Eyebrow>
        <div className="font-serif text-[40px] mt-2 text-paper">
          <Money amount={total} />
        </div>
      </DarkPanel>

      <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 1.4fr" }}>
        <Card>
          <Eyebrow>По статьям</Eyebrow>
          <div className="flex flex-col gap-3.5 mt-5">
            {byCategory.map((c, i) => (
              <ShareBar key={c.cat} label={c.cat} percent={total > 0 ? (c.sum / total) * 100 : 0} color={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
            ))}
            {byCategory.length === 0 && <div className="text-sm text-muted">Нет данных за этот период</div>}
          </div>
        </Card>
        <Card padding="px-6 py-1.5">
          <div className="flex gap-4 py-3.5 text-[10px] tracking-[0.2em] uppercase text-faint border-b border-border-strong">
            <span className="w-20">Дата</span>
            <span className="w-32">Статья</span>
            <span className="flex-1">Описание</span>
            <span className="w-24 text-right">Сумма</span>
          </div>
          {filtered.map((e) => (
            <button
              key={e.id}
              onClick={() => openEdit(e)}
              className="w-full border-0 bg-transparent cursor-pointer text-left flex items-center gap-4 py-3 border-b border-row last:border-b-0 hover:bg-hover text-[13px]"
            >
              <span className="w-20 text-muted">
                {monthLabel(e.month)} {e.year}
              </span>
              <span className="w-32">
                <Pill label={e.category} bg="#efefec" fg="#82827a" />
              </span>
              <span className="flex-1">{e.description}</span>
              <span className="w-24 text-right font-serif text-[15px]">
                <Money amount={e.sum} />
              </span>
            </button>
          ))}
          {filtered.length === 0 && <div className="py-8 text-center text-muted text-sm">Записей нет</div>}
        </Card>
      </div>

      {form && (
        <Modal title={editingId ? "Редактировать расход" : "Новый расход"} onClose={() => setForm(null)}>
          <div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Статья</div>
            <div className="flex gap-3 flex-wrap">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, category: c })}
                  className={`border-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold ${
                    form.category === c ? "bg-ink text-paper" : "bg-row text-muted"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <TextInput
              placeholder="Новая статья расходов…"
              className="mt-2.5"
              value={categories.includes(form.category) ? "" : form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <FieldGrid>
            <Field label="Описание">
              <TextInput value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label="Сумма">
              <TextInput type="number" value={form.sum} onChange={(e) => setForm({ ...form, sum: Number(e.target.value) })} />
            </Field>
            <Field label="Месяц">
              <select
                value={form.month}
                onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
              >
                {RU_MONTHS_FULL.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Год">
              <TextInput type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
            </Field>
          </FieldGrid>
          <div className="flex gap-3 mt-1">
            <Button onClick={save} disabled={pending || !form.category || !form.description} className="flex-1">
              {pending ? "Сохраняем…" : "Сохранить"}
            </Button>
            {editingId && (
              <Button variant="danger" onClick={remove} disabled={pending}>
                Удалить
              </Button>
            )}
            <Button variant="secondary" onClick={() => setForm(null)} className="flex-1">
              Отмена
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
