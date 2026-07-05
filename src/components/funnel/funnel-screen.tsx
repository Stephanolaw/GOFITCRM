"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, FieldGrid, ChipPicker } from "@/components/ui/field";
import { Money } from "@/components/currency/money";
import { CHANNEL_LABEL, FUNNEL_STAGE_LABEL, FUNNEL_STAGE_ORDER } from "@/lib/business";
import { createFunnelCard, updateFunnelCard, moveFunnelStage, type FunnelCardInput } from "@/actions/funnel";

type Card = {
  id: string;
  stage: string;
  clientName: string;
  phone: string | null;
  items: string;
  sum: number;
  channel: string;
};

const emptyForm: FunnelCardInput = { stage: "CONTACT", clientName: "", phone: "", items: "", sum: 0, channel: "INSTAGRAM" };

export function FunnelScreen({ cards }: { cards: Card[] }) {
  const router = useRouter();
  const [form, setForm] = useState<FunnelCardInput | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function openNew() {
    setForm({ ...emptyForm });
    setEditingId(null);
  }

  function openEdit(c: Card) {
    setForm({ stage: c.stage as FunnelCardInput["stage"], clientName: c.clientName, phone: c.phone ?? "", items: c.items, sum: c.sum, channel: c.channel as FunnelCardInput["channel"] });
    setEditingId(c.id);
  }

  function save() {
    if (!form) return;
    startTransition(async () => {
      if (editingId) await updateFunnelCard(editingId, form);
      else await createFunnelCard(form);
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  function move(id: string, dir: "back" | "forward") {
    startTransition(async () => {
      await moveFunnelStage(id, dir);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <div className="text-xs text-muted max-w-xl">
          Контакт → Переписка → Оплата → Крой → Пошив → Отправка → Контроль получения. Этапы «Контроль
          получения» в будущем обновляются автоматически по API Новой Пошты / Укрпошты.
        </div>
        <Button onClick={openNew}>+ Новая продажа</Button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3">
        {FUNNEL_STAGE_ORDER.map((stage) => {
          const stageCards = cards.filter((c) => c.stage === stage);
          return (
            <div key={stage} className="w-[240px] shrink-0 flex flex-col gap-3">
              <div className="text-[11px] tracking-[0.16em] uppercase text-muted font-bold flex items-center justify-between border-b border-border-strong pb-2">
                <span>{FUNNEL_STAGE_LABEL[stage]}</span>
                <span className="text-faint">{stageCards.length}</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {stageCards.map((c) => (
                  <div key={c.id} className="bg-white border border-border rounded-[12px] shadow-[0_1px_2px_rgba(27,25,22,0.04)] p-3.5">
                    <button onClick={() => openEdit(c)} className="text-left border-0 bg-transparent cursor-pointer w-full">
                      <div className="font-bold text-sm">{c.clientName}</div>
                      <div className="text-xs text-muted mt-1">{c.items}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] uppercase tracking-wide text-faint">{CHANNEL_LABEL[c.channel]}</span>
                        <span className="font-serif text-sm">
                          <Money amount={c.sum} />
                        </span>
                      </div>
                    </button>
                    <div className="flex justify-between mt-2.5 pt-2.5 border-t border-row">
                      <button
                        onClick={() => move(c.id, "back")}
                        disabled={pending || stage === FUNNEL_STAGE_ORDER[0]}
                        className="border-0 bg-transparent cursor-pointer text-muted hover:text-ink disabled:opacity-30 text-sm"
                      >
                        ←
                      </button>
                      <button
                        onClick={() => move(c.id, "forward")}
                        disabled={pending || stage === FUNNEL_STAGE_ORDER[FUNNEL_STAGE_ORDER.length - 1]}
                        className="border-0 bg-transparent cursor-pointer text-accent hover:brightness-90 disabled:opacity-30 text-sm"
                      >
                        →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {form && (
        <Modal title={editingId ? "Редактировать продажу" : "Новая продажа"} onClose={() => setForm(null)}>
          <div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Этап</div>
            <ChipPicker options={FUNNEL_STAGE_ORDER} value={form.stage} onChange={(v) => setForm({ ...form, stage: v })} labels={FUNNEL_STAGE_LABEL} />
          </div>
          <FieldGrid>
            <Field label="Клиент">
              <TextInput value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
            </Field>
            <Field label="Телефон">
              <TextInput value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="Товары">
              <TextInput value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} />
            </Field>
            <Field label="Сумма">
              <TextInput type="number" value={form.sum} onChange={(e) => setForm({ ...form, sum: Number(e.target.value) })} />
            </Field>
            <Field label="Канал">
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value as FunnelCardInput["channel"] })}
                className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
              >
                {Object.entries(CHANNEL_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </FieldGrid>
          <div className="flex gap-3 mt-1">
            <Button onClick={save} disabled={pending || !form.clientName} className="flex-1">
              {pending ? "Сохраняем…" : "Сохранить"}
            </Button>
            <Button variant="secondary" onClick={() => setForm(null)} className="flex-1">
              Отмена
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
