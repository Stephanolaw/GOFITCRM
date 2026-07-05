"use client";

import { useMemo, useState, useTransition } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, TextInput, TextArea, FieldGrid, ChipPicker } from "@/components/ui/field";
import { SearchPicker } from "@/components/ui/search-picker";
import { Money } from "@/components/currency/money";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL } from "@/lib/business";
import { createOrder, updateOrder, type OrderInput } from "@/actions/orders";
import type { ClientOption, EmployeeOption, OrderRow, ProductOption } from "./types";

const SIZES = ["XS", "S", "M", "L", "XL", "Индивидуальный"];
const STATUSES = ["NEW", "PAID", "SHIPPED", "DELIVERED", "RETURNED"] as const;

type FormItem = { productId: string | null; productName: string; size: string; qty: number; priceAtOrder: number };

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function OrderFormModal({
  order,
  clients,
  products,
  employees,
  onClose,
  onSaved,
}: {
  order: OrderRow | null;
  clients: ClientOption[];
  products: ProductOption[];
  employees: { managers: EmployeeOption[]; cutters: EmployeeOption[]; sewers: EmployeeOption[] };
  onClose: () => void;
  onSaved: () => void;
}) {
  const [clientId, setClientId] = useState(order?.clientId ?? "");
  const [clientName, setClientName] = useState(order?.clientName ?? "");
  const [phone, setPhone] = useState(order?.phone ?? "");
  const [channel, setChannel] = useState<OrderInput["channel"]>((order?.channel as OrderInput["channel"]) ?? "INSTAGRAM");
  const [status, setStatus] = useState<OrderInput["status"]>((order?.status as OrderInput["status"]) ?? "NEW");
  const [items, setItems] = useState<FormItem[]>(order?.items ?? []);
  const [sum, setSum] = useState(order?.sum ?? 0);
  const [pickSize, setPickSize] = useState("M");
  const [measurements, setMeasurements] = useState(order?.measurements ?? "");
  const [payMethod, setPayMethod] = useState(order?.payMethod ?? "");
  const [payTo, setPayTo] = useState(order?.payTo ?? "");
  const [shipOperator, setShipOperator] = useState(order?.shipOperator ?? "");
  const [shipDestination, setShipDestination] = useState(order?.shipDestination ?? "");
  const [trackNumber, setTrackNumber] = useState(order?.trackNumber ?? "");
  const [shipStatus, setShipStatus] = useState(order?.shipStatus ?? "");
  const [managerId, setManagerId] = useState(order?.managerId ?? "");
  const [cutterId, setCutterId] = useState(order?.cutterId ?? "");
  const [sewerId, setSewerId] = useState(order?.sewerId ?? "");
  const [takenAt, setTakenAt] = useState(toDatetimeLocal(order?.takenAt ?? null));
  const [dueDays, setDueDays] = useState(order?.dueDays ?? 14);
  const [pending, startTransition] = useTransition();

  const dueHint = useMemo(() => {
    if (!takenAt) return null;
    return `Ожидаемый срок сдачи считается от даты взятия в работу + ${dueDays} раб. дней.`;
  }, [takenAt, dueDays]);

  function addItem(p: ProductOption) {
    setItems((prev) => [...prev, { productId: p.id, productName: p.name, size: pickSize, qty: 1, priceAtOrder: p.price }]);
    setSum((s) => s + p.price);
  }

  function removeItem(idx: number) {
    setItems((prev) => {
      const item = prev[idx];
      setSum((s) => Math.max(0, s - item.priceAtOrder * item.qty));
      return prev.filter((_, i) => i !== idx);
    });
  }

  function save() {
    if (!clientId || items.length === 0) return;
    const input: OrderInput = {
      clientId,
      phone,
      channel,
      status,
      sum,
      measurements: measurements || null,
      payMethod: payMethod || null,
      payTo: payTo || null,
      shipOperator: shipOperator || null,
      shipDestination: shipDestination || null,
      trackNumber: trackNumber || null,
      shipStatus: shipStatus || null,
      managerId: managerId || null,
      cutterId: cutterId || null,
      sewerId: sewerId || null,
      takenAt: takenAt ? new Date(takenAt).toISOString() : null,
      dueDays,
      items,
    };
    startTransition(async () => {
      if (order) {
        await updateOrder(order.id, input);
      } else {
        await createOrder(input);
      }
      onSaved();
    });
  }

  return (
    <Modal title={order ? `Заказ №${order.number}` : "Новый заказ"} onClose={onClose} width={640}>
      <div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Статус заказа</div>
        <ChipPicker options={STATUSES} value={status} onChange={setStatus} labels={ORDER_STATUS_LABEL} />
      </div>

      <div className="border border-border rounded-[10px] p-4 flex flex-col gap-3">
        <div className="text-[10px] tracking-[0.2em] uppercase text-muted">Клиент</div>
        {clientId ? (
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">{clientName}</span>
            <button type="button" onClick={() => setClientId("")} className="border-0 bg-transparent cursor-pointer text-accent text-xs uppercase tracking-wide">
              Изменить
            </button>
          </div>
        ) : (
          <SearchPicker
            placeholder="Поиск клиента по имени…"
            items={clients}
            getLabel={(c) => c.name}
            getSublabel={(c) => c.phone}
            onPick={(c) => {
              setClientId(c.id);
              setClientName(c.name);
              setPhone(c.phone);
            }}
          />
        )}
      </div>

      <div className="border border-border rounded-[10px] p-4 flex flex-col gap-3">
        <div className="text-[10px] tracking-[0.2em] uppercase text-muted">Добавить товар из каталога</div>
        <div className="flex gap-2 flex-wrap">
          {SIZES.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setPickSize(s)}
              className={`cursor-pointer border-0 rounded-full px-3 py-1 text-xs font-bold ${
                pickSize === s ? "bg-ink text-paper" : "bg-row text-muted"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <SearchPicker
          placeholder="Поиск по каталогу…"
          items={products}
          getLabel={(p) => p.name}
          getSublabel={(p) => `${p.price.toLocaleString("ru-RU")} ₴`}
          onPick={addItem}
        />
        {items.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {items.map((it, i) => (
              <span key={i} className="inline-flex items-center gap-2 bg-hover rounded-full pl-3 pr-1.5 py-1 text-xs">
                {it.productName} ({it.size})
                <button type="button" onClick={() => removeItem(i)} className="border-0 cursor-pointer bg-transparent text-muted hover:text-danger">
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <FieldGrid>
        <Field label="Телефон">
          <TextInput value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="Канал">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as OrderInput["channel"])}
            className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
          >
            {Object.entries(CHANNEL_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Сумма">
          <TextInput type="number" value={sum} onChange={(e) => setSum(Number(e.target.value))} />
        </Field>
        <Field label="Срок пошива (раб. дней)">
          <TextInput type="number" value={dueDays} onChange={(e) => setDueDays(Number(e.target.value))} />
        </Field>
        <Field label="Взято в работу">
          <TextInput type="datetime-local" value={takenAt} onChange={(e) => setTakenAt(e.target.value)} />
        </Field>
      </FieldGrid>
      {dueHint && <div className="text-xs text-faint -mt-2">{dueHint}</div>}

      <Field label="Мерки / индивидуальные пожелания">
        <TextArea rows={2} value={measurements ?? ""} onChange={(e) => setMeasurements(e.target.value)} />
      </Field>

      <FieldGrid>
        <Field label="Способ оплаты">
          <TextInput value={payMethod ?? ""} onChange={(e) => setPayMethod(e.target.value)} />
        </Field>
        <Field label="Куда поступила оплата">
          <TextInput value={payTo ?? ""} onChange={(e) => setPayTo(e.target.value)} />
        </Field>
        <Field label="Оператор доставки">
          <TextInput value={shipOperator ?? ""} onChange={(e) => setShipOperator(e.target.value)} />
        </Field>
        <Field label="Адрес доставки">
          <TextInput value={shipDestination ?? ""} onChange={(e) => setShipDestination(e.target.value)} />
        </Field>
        <Field label="ТТН">
          <TextInput value={trackNumber ?? ""} onChange={(e) => setTrackNumber(e.target.value)} />
        </Field>
        <Field label="Статус доставки">
          <TextInput value={shipStatus ?? ""} onChange={(e) => setShipStatus(e.target.value)} />
        </Field>
      </FieldGrid>

      <FieldGrid>
        <Field label="Менеджер">
          <select
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
            className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
          >
            <option value="">—</option>
            {employees.managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Закройщик">
          <select
            value={cutterId}
            onChange={(e) => setCutterId(e.target.value)}
            className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
          >
            <option value="">—</option>
            {employees.cutters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Швея">
          <select
            value={sewerId}
            onChange={(e) => setSewerId(e.target.value)}
            className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
          >
            <option value="">—</option>
            {employees.sewers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
      </FieldGrid>

      <div className="flex justify-between items-center text-sm pt-1">
        <span className="text-muted">Сумма заказа</span>
        <span className="font-serif text-xl">
          <Money amount={sum} />
        </span>
      </div>

      <div className="flex gap-3 mt-1">
        <Button onClick={save} disabled={pending || !clientId || items.length === 0} className="flex-1">
          {pending ? "Сохраняем…" : "Сохранить"}
        </Button>
        <Button variant="secondary" onClick={onClose} className="flex-1">
          Отмена
        </Button>
      </div>
    </Modal>
  );
}
