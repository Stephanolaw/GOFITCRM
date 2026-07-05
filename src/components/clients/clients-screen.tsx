"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { Field, TextInput, FieldGrid, ChipPicker } from "@/components/ui/field";
import { Money } from "@/components/currency/money";
import { SEGMENT_LABEL, CHANNEL_LABEL, segmentStyle, formatDate } from "@/lib/business";
import { createClient, updateClient, type ClientInput } from "@/actions/clients";

type ClientRow = {
  id: string;
  name: string;
  phone: string;
  segment: string;
  channel: string;
  favCategory: string;
  ordersCount: number;
  ltv: number;
  lastOrder: string | null;
};

const SEGMENTS = ["ALL", "VIP", "REGULAR", "NEW", "DORMANT"] as const;
const SEGMENT_FILTER_LABEL: Record<string, string> = { ALL: "Все", ...SEGMENT_LABEL };

const emptyForm: ClientInput = { name: "", phone: "", segment: "NEW", channel: "INSTAGRAM", favCategory: "" };

export function ClientsScreen({ clients, canEdit }: { clients: ClientRow[]; canEdit: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState<(typeof SEGMENTS)[number]>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<ClientInput | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (segmentFilter !== "ALL" && c.segment !== segmentFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.phone.includes(q)) return false;
      return true;
    });
  }, [clients, search, segmentFilter]);

  const selected = clients.find((c) => c.id === selectedId) ?? null;

  function openNew() {
    setForm({ ...emptyForm });
    setEditingId(null);
  }

  function openEdit(c: ClientRow) {
    setForm({ name: c.name, phone: c.phone, segment: c.segment as ClientInput["segment"], channel: c.channel as ClientInput["channel"], favCategory: c.favCategory });
    setEditingId(c.id);
  }

  function save() {
    if (!form) return;
    startTransition(async () => {
      if (editingId) {
        await updateClient(editingId, form);
      } else {
        await createClient(form);
      }
      setForm(null);
      setEditingId(null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-5.5 flex-wrap items-center">
        <input
          placeholder="Поиск по имени или телефону…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[240px] px-0.5 py-3 border-0 border-b border-border-strong bg-transparent font-sans text-sm outline-none text-ink"
        />
        <div className="flex gap-4.5 flex-wrap items-center">
          {SEGMENTS.map((s) => (
            <Chip key={s} label={SEGMENT_FILTER_LABEL[s]} active={segmentFilter === s} onClick={() => setSegmentFilter(s)} />
          ))}
        </div>
        {canEdit && (
          <Button onClick={openNew}>+ Новый клиент</Button>
        )}
      </div>

      <div className="flex gap-5.5 items-start flex-wrap">
        <Card padding="px-6.5 py-1.5" className="flex-[2] min-w-[320px]">
          {filtered.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full border-0 cursor-pointer text-left flex items-center gap-4 py-3.5 px-1.5 border-b border-row last:border-b-0 font-sans text-[13px] flex-wrap hover:bg-hover ${
                selectedId === c.id ? "bg-hover" : "bg-transparent"
              }`}
            >
              <Avatar name={c.name} />
              <div className="flex-1 min-w-[130px]">
                <div className="font-bold text-sm">{c.name}</div>
                <div className="text-muted text-xs mt-0.5">{c.phone}</div>
              </div>
              <span className="w-24 text-center">
                {(() => {
                  const st = segmentStyle(c.segment);
                  return <Pill label={SEGMENT_LABEL[c.segment]} bg={st.bg} fg={st.fg} />;
                })()}
              </span>
              <span className="w-[66px] text-right text-muted">{c.ordersCount} зак.</span>
              <span className="w-[104px] text-right font-serif text-[15px]">
                <Money amount={c.ltv} />
              </span>
            </button>
          ))}
          {filtered.length === 0 && <div className="py-8 text-center text-muted text-sm">Ничего не найдено</div>}
        </Card>

        {selected && (
          <div className="flex-1 min-w-[280px] bg-ink text-paper p-[30px] sticky top-6">
            <div className="text-[10px] tracking-[0.28em] uppercase text-accent">Карточка клиента</div>
            <div className="font-serif text-[26px] mt-3.5">{selected.name}</div>
            <div className="text-[13px] text-faint mt-1">{selected.phone}</div>
            <div
              className="grid grid-cols-2 gap-px mt-6"
              style={{ background: "rgba(247,247,245,0.16)", border: "1px solid rgba(247,247,245,0.16)" }}
            >
              <div className="bg-ink p-4">
                <div className="text-[10px] tracking-[0.18em] uppercase text-faint">Заказов</div>
                <div className="font-serif text-[26px] mt-1.5">{selected.ordersCount}</div>
              </div>
              <div className="bg-ink p-4">
                <div className="text-[10px] tracking-[0.18em] uppercase text-faint">LTV</div>
                <div className="font-serif text-[26px] mt-1.5">
                  <Money amount={selected.ltv} />
                </div>
              </div>
            </div>
            <div className="mt-5.5 text-[13px] flex flex-col">
              <Row label="Сегмент" value={SEGMENT_LABEL[selected.segment]} />
              <Row label="Канал" value={CHANNEL_LABEL[selected.channel]} />
              <Row label="Любимая категория" value={selected.favCategory || "—"} />
              <Row label="Последний заказ" value={formatDate(selected.lastOrder)} last />
            </div>
            <div className="mt-5.5 flex gap-2.5">
              {canEdit && (
                <button
                  onClick={() => openEdit(selected)}
                  className="flex-1 border cursor-pointer rounded-[10px] py-3.5 bg-transparent text-paper font-sans text-[11px] tracking-[0.16em] uppercase font-bold transition-all hover:bg-accent hover:border-accent"
                  style={{ borderColor: "rgba(247,247,245,0.3)" }}
                >
                  Редактировать
                </button>
              )}
              <button
                onClick={() => router.push(`/orders?client=${selected.id}`)}
                className="flex-1 border cursor-pointer rounded-[10px] py-3.5 bg-transparent text-paper font-sans text-[11px] tracking-[0.16em] uppercase font-bold transition-all hover:bg-accent hover:border-accent"
                style={{ borderColor: "rgba(247,247,245,0.3)" }}
              >
                Заказы
              </button>
            </div>
          </div>
        )}
      </div>

      {form && (
        <Modal title={editingId ? "Редактировать клиента" : "Новый клиент"} onClose={() => setForm(null)}>
          <div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Сегмент</div>
            <ChipPicker
              options={["VIP", "REGULAR", "NEW", "DORMANT"] as const}
              value={form.segment}
              onChange={(v) => setForm({ ...form, segment: v })}
              labels={SEGMENT_LABEL as Record<string, string>}
            />
          </div>
          <FieldGrid>
            <Field label="Имя">
              <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Телефон">
              <TextInput value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="Канал">
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value as ClientInput["channel"] })}
                className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
              >
                {Object.entries(CHANNEL_LABEL).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Любимая категория">
              <TextInput value={form.favCategory} onChange={(e) => setForm({ ...form, favCategory: e.target.value })} />
            </Field>
          </FieldGrid>
          <div className="flex gap-3 mt-2">
            <Button onClick={save} disabled={pending || !form.name || !form.phone} className="flex-1">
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

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className="flex justify-between py-2.5"
      style={!last ? { borderBottom: "1px solid rgba(247,247,245,0.12)" } : undefined}
    >
      <span className="text-faint">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
