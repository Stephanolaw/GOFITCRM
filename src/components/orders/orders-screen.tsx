"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Money } from "@/components/currency/money";
import { assignSewer, moveQueue } from "@/actions/production";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL, dueInfo, orderStatusStyle, formatDate } from "@/lib/business";
import { OrderDetailModal } from "./order-detail-modal";
import { OrderFormModal } from "./order-form-modal";
import type { ClientOption, EmployeeOption, OrderRow, ProductOption } from "./types";
import type { Role } from "@/generated/prisma/enums";

const STATUS_FILTERS = ["ALL", "NEW", "PAID", "SHIPPED", "DELIVERED", "RETURNED"] as const;
const STATUS_FILTER_LABEL: Record<string, string> = { ALL: "Все", ...ORDER_STATUS_LABEL };

const TERMINAL = ["SHIPPED", "DELIVERED", "RETURNED"];

export function OrdersScreen({
  canEdit,
  role,
  orders,
  employees,
  products,
  clients,
  initialClientFilter,
  initialOpenNumber,
}: {
  canEdit: boolean;
  role: Role;
  currentUserId: string;
  orders: OrderRow[];
  employees: { managers: EmployeeOption[]; cutters: EmployeeOption[]; sewers: EmployeeOption[] };
  products: ProductOption[];
  clients: ClientOption[];
  initialClientFilter: string | null;
  initialOpenNumber?: number | null;
}) {
  const router = useRouter();
  const [view, setView] = useState<"queue" | "list">("queue");
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("ALL");
  const [clientFilter, setClientFilter] = useState(initialClientFilter);
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(
    initialOpenNumber ? orders.find((o) => o.number === initialOpenNumber) ?? null : null
  );
  const [formOrder, setFormOrder] = useState<OrderRow | null | "new">(null);
  const [pending, startTransition] = useTransition();

  // Re-open the requested order if `initialOpenNumber` changes on a later navigation
  // to this same page (e.g. clicking another completed order from the sewer's detail panel).
  const [seenOpenNumber, setSeenOpenNumber] = useState(initialOpenNumber ?? null);
  if ((initialOpenNumber ?? null) !== seenOpenNumber) {
    setSeenOpenNumber(initialOpenNumber ?? null);
    if (initialOpenNumber) {
      const match = orders.find((o) => o.number === initialOpenNumber);
      if (match) {
        setSelectedOrder(match);
        setView("list");
      }
    }
  }

  const canSewAct = canEdit || role === "SEWER";

  const queueRows = useMemo(
    () =>
      orders
        .filter((o) => o.sewerId && !TERMINAL.includes(o.status))
        .sort((a, b) => (a.queuePos ?? 0) - (b.queuePos ?? 0)),
    [orders]
  );
  const sewNewRows = useMemo(
    () => orders.filter((o) => o.cutDone && !o.sewerId && !TERMINAL.includes(o.status)),
    [orders]
  );

  const overdue = queueRows.filter((o) => (dueInfo(o.takenAt ? new Date(o.takenAt) : null, o.dueDays).daysLeft ?? 0) < 0);

  const clientFilterOrder = clientFilter ? orders.find((o) => o.clientId === clientFilter) : null;
  const clientFilterLabel = clientFilterOrder ? `Клиент: ${clientFilterOrder.clientName} ✕` : null;

  const listRows = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (clientFilter && o.clientId !== clientFilter) return false;
      return true;
    });
  }, [orders, statusFilter, clientFilter]);

  function take(orderId: string) {
    startTransition(async () => {
      await assignSewer(orderId);
      router.refresh();
    });
  }

  function move(orderId: string, dir: "up" | "down") {
    startTransition(async () => {
      await moveQueue(orderId, dir);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {canEdit && (
        <div className="flex gap-6.5 flex-wrap items-center border-b border-border pb-1">
          <button
            onClick={() => setView("queue")}
            className="border-0 cursor-pointer rounded-md py-2 bg-transparent font-sans text-xs tracking-[0.2em] uppercase font-extrabold"
            style={{ color: view === "queue" ? "#1b1916" : "#a3a39c", borderBottom: `2px solid ${view === "queue" ? "#c2472e" : "transparent"}` }}
          >
            Очередь производства
          </button>
          <button
            onClick={() => setView("list")}
            className="border-0 cursor-pointer rounded-md py-2 bg-transparent font-sans text-xs tracking-[0.2em] uppercase font-extrabold"
            style={{ color: view === "list" ? "#1b1916" : "#a3a39c", borderBottom: `2px solid ${view === "list" ? "#c2472e" : "transparent"}` }}
          >
            Все заказы
          </button>
        </div>
      )}

      {(view === "queue" || !canEdit) && (
        <div className="flex flex-col gap-3.5">
          <div className="text-xs text-muted">
            Заказы движутся по очереди пошива. Срок — 14 рабочих дней с момента взятия в работу.
          </div>

          {canEdit && (
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <KpiCard label="Просроченные" count={overdue.length} sum={overdue.reduce((a, o) => a + o.sum, 0)} accent="#bb3a22" />
              <KpiCard label="В работе сейчас" count={queueRows.length} sum={queueRows.reduce((a, o) => a + o.sum, 0)} accent="#1b1916" />
              <KpiCard label="Готовы к пошиву" count={sewNewRows.length} sum={sewNewRows.reduce((a, o) => a + o.sum, 0)} accent="#8a713f" />
            </div>
          )}

          {sewNewRows.length > 0 && (
            <div className="bg-white border-2 border-accent px-5.5 pb-2">
              <div className="py-3 text-[10px] tracking-[0.22em] uppercase text-accent font-extrabold border-b border-border-strong">
                Неразобранное · готовый крой ждёт швею
              </div>
              {sewNewRows.map((o) => {
                const due = dueInfo(null, o.dueDays);
                return (
                  <div key={o.id} className="flex items-center gap-3.5 py-3.5 border-b border-row last:border-b-0 text-[13px] flex-wrap">
                    <span className="font-extrabold w-14">№{o.number}</span>
                    <div onClick={() => setSelectedOrder(o)} className="flex-1 min-w-[150px] cursor-pointer rounded-lg px-1.5 -mx-1.5 hover:bg-hover transition-colors">
                      <div className="font-bold">{itemsSummary(o)} ↗</div>
                      <div className="text-xs text-muted mt-0.5">{o.clientName}</div>
                    </div>
                    <div className="w-[140px]">
                      <div className="text-[10px] tracking-[0.14em] uppercase text-faint">Раскроил</div>
                      <div className="font-bold mt-0.5">{o.cutterName ?? "—"}</div>
                    </div>
                    <Pill label={due.label} bg={due.bg} fg={due.fg} />
                    {canSewAct && (
                      <Button onClick={() => take(o.id)} disabled={pending}>
                        Взять в заказ
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {queueRows.map((o, i) => {
            const due = dueInfo(o.takenAt ? new Date(o.takenAt) : null, o.dueDays);
            return (
              <Card key={o.id} padding="py-4.5 px-5.5" className="flex items-center gap-5 flex-wrap">
                <div className="font-serif text-3xl text-accent w-10">{i + 1}</div>
                <div onClick={() => setSelectedOrder(o)} className="flex-[2] min-w-[180px] cursor-pointer rounded-lg px-1.5 -mx-1.5 hover:bg-hover transition-colors">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-sm font-extrabold">№{o.number}</span>
                    <span className="text-sm">{o.clientName} ↗</span>
                  </div>
                  <div className="text-xs text-muted mt-0.5">{itemsSummary(o)}</div>
                </div>
                <div className="flex-1 min-w-[140px]">
                  <div className="text-[10px] tracking-[0.18em] uppercase text-faint">Швея</div>
                  <div className="text-[13px] font-bold mt-0.5">{o.sewerName}</div>
                  <div className="text-[11px] text-faint mt-0.5">в работе с {formatDate(o.takenAt)}</div>
                </div>
                <Pill label={due.label} bg={due.bg} fg={due.fg} />
                {canEdit && (
                  <div className="flex gap-1.5">
                    {i > 0 && (
                      <IconButton onClick={() => move(o.id, "up")}>↑</IconButton>
                    )}
                    {i < queueRows.length - 1 && (
                      <IconButton onClick={() => move(o.id, "down")}>↓</IconButton>
                    )}
                    <button
                      onClick={() => setSelectedOrder(o)}
                      className="h-9 px-4 border border-border-strong cursor-pointer bg-transparent text-avatar-fg text-[10px] tracking-[0.14em] uppercase font-extrabold hover:bg-accent hover:border-accent hover:text-paper transition-all"
                    >
                      Открыть
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
          {queueRows.length === 0 && sewNewRows.length === 0 && (
            <div className="text-center text-muted text-sm py-10">Очередь пуста</div>
          )}
        </div>
      )}

      {view === "list" && canEdit && (
        <div className="flex flex-col gap-5">
          <div className="flex gap-5 flex-wrap items-center">
            {STATUS_FILTERS.map((s) => (
              <Chip key={s} label={STATUS_FILTER_LABEL[s]} active={statusFilter === s} onClick={() => setStatusFilter(s)} />
            ))}
            {clientFilterLabel && (
              <button
                onClick={() => setClientFilter(null)}
                className="border-0 cursor-pointer rounded-[10px] px-3.5 py-2 bg-accent text-paper font-sans text-[11px] tracking-[0.14em] uppercase font-bold hover:brightness-95"
              >
                {clientFilterLabel}
              </button>
            )}
            <div className="flex-1" />
            <Button onClick={() => setFormOrder("new")}>+ Новый заказ</Button>
          </div>
          <Card padding="px-6.5 py-1.5">
            <div className="flex gap-4 py-3.5 text-[10px] tracking-[0.2em] uppercase text-faint border-b border-border-strong">
              <span className="w-[60px]">Номер</span>
              <span className="flex-1 min-w-[140px]">Клиент</span>
              <span className="w-[90px]">Канал</span>
              <span className="w-20">Дата</span>
              <span className="w-[100px] text-right">Сумма</span>
              <span className="w-[104px] text-center">Статус</span>
            </div>
            {listRows.map((o) => {
              const style = orderStatusStyle(o.status);
              return (
                <div key={o.id} className="flex items-center gap-4 py-3.5 border-b border-row last:border-b-0 text-[13px] flex-wrap">
                  <span className="font-extrabold w-[60px]">№{o.number}</span>
                  <span className="flex-1 min-w-[140px]">{o.clientName}</span>
                  <span className="text-muted w-[90px]">{CHANNEL_LABEL[o.channel]}</span>
                  <span className="text-muted w-20">{formatDate(o.orderDate)}</span>
                  <span className="font-serif text-[15px] w-[100px] text-right">
                    <Money amount={o.sum} />
                  </span>
                  <span className="w-[104px] text-center">
                    <Pill as="button" label={ORDER_STATUS_LABEL[o.status]} bg={style.bg} fg={style.fg} onClick={() => setSelectedOrder(o)} />
                  </span>
                </div>
              );
            })}
            {listRows.length === 0 && <div className="py-8 text-center text-muted text-sm">Ничего не найдено</div>}
          </Card>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          canEdit={canEdit}
          onClose={() => setSelectedOrder(null)}
          onEdit={() => {
            setFormOrder(selectedOrder);
            setSelectedOrder(null);
          }}
        />
      )}

      {formOrder && (
        <OrderFormModal
          order={formOrder === "new" ? null : formOrder}
          clients={clients}
          products={products}
          employees={employees}
          onClose={() => setFormOrder(null)}
          onSaved={() => {
            setFormOrder(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function itemsSummary(o: OrderRow): string {
  return o.items.map((i) => `${i.productName} (${i.size})`).join(", ");
}

function KpiCard({ label, count, sum, accent }: { label: string; count: number; sum: number; accent: string }) {
  return (
    <Card padding="p-5">
      <div className="text-[11px] tracking-[0.18em] uppercase text-muted">{label}</div>
      <div className="flex items-baseline gap-2.5 mt-2">
        <span className="font-sans font-extrabold text-2xl" style={{ color: accent }}>
          {count}
        </span>
        <span className="text-sm text-muted">
          на <Money amount={sum} />
        </span>
      </div>
    </Card>
  );
}

function IconButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="w-9 h-9 border border-border-strong cursor-pointer bg-transparent text-avatar-fg text-sm font-extrabold hover:bg-ink hover:text-paper transition-all"
    >
      {children}
    </button>
  );
}
