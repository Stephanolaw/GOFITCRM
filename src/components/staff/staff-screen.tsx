"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, FieldGrid, ChipPicker } from "@/components/ui/field";
import { createEmployee, updateEmployee, deleteEmployee } from "@/actions/staff";
import { ROLE_META } from "@/lib/roles";
import type { Role } from "@/generated/prisma/enums";

type Employee = {
  id: string;
  name: string;
  role: Role;
  email: string;
  birth: string | null;
  phone: string | null;
  passport: string | null;
  address: string | null;
};

const ROLES = ["ADMIN", "MANAGER", "SMM", "SEWER", "CUTTER"] as const;
const ROLE_LABEL: Record<string, string> = Object.fromEntries(Object.entries(ROLE_META).map(([k, v]) => [k, v.label]));

type FormState = {
  name: string;
  role: Role;
  email: string;
  password: string;
  birth: string;
  phone: string;
  passport: string;
  address: string;
};

const emptyForm: FormState = { name: "", role: "SEWER", email: "", password: "", birth: "", phone: "", passport: "", address: "" };

export function StaffScreen({ employees }: { employees: Employee[] }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function openNew() {
    setForm({ ...emptyForm });
    setEditingId(null);
  }

  function openEdit(e: Employee) {
    setForm({
      name: e.name,
      role: e.role,
      email: e.email,
      password: "",
      birth: e.birth ?? "",
      phone: e.phone ?? "",
      passport: e.passport ?? "",
      address: e.address ?? "",
    });
    setEditingId(e.id);
  }

  function save() {
    if (!form) return;
    startTransition(async () => {
      if (editingId) {
        await updateEmployee(editingId, { ...form, password: form.password || undefined });
      } else {
        await createEmployee({ ...form, password: form.password });
      }
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  function remove() {
    if (!editingId) return;
    startTransition(async () => {
      await deleteEmployee(editingId);
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Button onClick={openNew}>+ Новый сотрудник</Button>
      </div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {employees.map((e) => (
          <Card key={e.id} className="flex flex-col gap-3 cursor-pointer" padding="p-5">
            <button onClick={() => openEdit(e)} className="border-0 bg-transparent cursor-pointer text-left flex flex-col gap-3 w-full">
              <div className="flex items-center gap-3">
                <Avatar name={e.name} size={40} />
                <div className="flex-1">
                  <div className="font-bold text-sm">{e.name}</div>
                  <div className="text-xs text-muted mt-0.5">{e.email}</div>
                </div>
                <Pill
                  label={ROLE_LABEL[e.role]}
                  bg={e.role === "ADMIN" ? "#1b1916" : "#efefec"}
                  fg={e.role === "ADMIN" ? "#f7f7f5" : "#82827a"}
                />
              </div>
              <div className="text-xs text-muted flex flex-col gap-1 pt-2 border-t border-row">
                {e.birth && <span>Дата рождения: {e.birth}</span>}
                {e.phone && <span>Телефон: {e.phone}</span>}
                {e.passport && <span>Паспорт: {e.passport}</span>}
                {e.address && <span>Адрес: {e.address}</span>}
              </div>
            </button>
          </Card>
        ))}
      </div>

      {form && (
        <Modal title={editingId ? "Редактировать сотрудника" : "Новый сотрудник"} onClose={() => setForm(null)}>
          <div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Роль</div>
            <ChipPicker options={ROLES} value={form.role} onChange={(v) => setForm({ ...form, role: v })} labels={ROLE_LABEL} />
          </div>
          <FieldGrid>
            <Field label="Имя и фамилия">
              <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Дата рождения">
              <TextInput value={form.birth} onChange={(e) => setForm({ ...form, birth: e.target.value })} placeholder="дд.мм.гггг" />
            </Field>
            <Field label="Телефон">
              <TextInput value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="Паспорт">
              <TextInput value={form.passport} onChange={(e) => setForm({ ...form, passport: e.target.value })} />
            </Field>
            <Field label="Адрес проживания">
              <TextInput value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Field>
            <Field label="Почта (логин)">
              <TextInput type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label={editingId ? "Новый пароль (необязательно)" : "Пароль"}>
              <TextInput type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
          </FieldGrid>
          <div className="flex gap-3 mt-1">
            <Button onClick={save} disabled={pending || !form.name || !form.email || (!editingId && form.password.length < 4)} className="flex-1">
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
