"use client";

import { Modal } from "@/components/ui/modal";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Money } from "@/components/currency/money";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL, orderStatusStyle, formatDateTime, formatDate } from "@/lib/business";
import type { OrderRow } from "./types";

export function OrderDetailModal({
  order,
  canEdit,
  onClose,
  onEdit,
}: {
  order: OrderRow;
  canEdit: boolean;
  onClose: () => void;
  onEdit: () => void;
}) {
  const style = orderStatusStyle(order.status);
  return (
    <Modal title={`Заказ №${order.number}`} onClose={onClose} width={620}>
      <div className="flex items-center justify-between -mt-1">
        <div className="text-sm text-muted">{formatDate(order.orderDate)}</div>
        <div className="flex items-center gap-3">
          <span className="font-serif text-xl">
            <Money amount={order.sum} />
          </span>
          <Pill label={ORDER_STATUS_LABEL[order.status]} bg={style.bg} fg={style.fg} />
        </div>
      </div>

      <Section title="Клиент">
        <Line label="Имя" value={order.clientName} />
        <Line label="Телефон" value={order.phone} />
        <Line label="Канал" value={CHANNEL_LABEL[order.channel]} last />
      </Section>

      <Section title="Товар">
        {order.items.map((it, i) => (
          <Line key={i} label={`${it.productName} (${it.size}) × ${it.qty}`} value={<Money amount={it.priceAtOrder * it.qty} />} />
        ))}
        {order.measurements && <Line label="Мерки" value={order.measurements} />}
        <Line label="Закройщик" value={order.cutterName ? `${order.cutterName} · ${order.cutDone ? "раскроено" : "в работе"}` : "не назначен"} />
        <Line label="Швея" value={order.sewerName ? `${order.sewerName} · с ${formatDateTime(order.takenAt)}` : "не назначена"} last />
      </Section>

      <Section title="Оплата">
        <Line label="Способ" value={order.payMethod || "—"} />
        <Line label="Куда поступило" value={order.payTo || "—"} last />
      </Section>

      <Section title="Отправка">
        <Line label="Оператор" value={order.shipOperator || "—"} />
        <Line label="Адрес" value={order.shipDestination || "—"} />
        <Line label="ТТН" value={order.trackNumber || "—"} />
        <Line label="Статус" value={order.shipStatus || "—"} last />
      </Section>

      <div className="flex gap-3 mt-1">
        {canEdit && (
          <Button onClick={onEdit} className="flex-1">
            Редактировать
          </Button>
        )}
        <Button variant="secondary" onClick={onClose} className="flex-1">
          Закрыть
        </Button>
      </div>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2">{title}</div>
      <div className="flex flex-col border-t border-row">{children}</div>
    </div>
  );
}

function Line({ label, value, last }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2.5 text-[13px] ${!last ? "border-b border-row" : ""}`}>
      <span className="text-muted">{label}</span>
      <span className="font-bold text-right">{value}</span>
    </div>
  );
}
