"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Money } from "@/components/currency/money";
import { assignCutter, completeCutting } from "@/actions/production";
import { canEditForRole } from "@/lib/roles";
import type { Role } from "@/generated/prisma/enums";

type CutterStat = {
  id: string;
  name: string;
  doneToday: number;
  doneMonth: number;
  avgPerDay: number;
  inQueue: number;
  payout: number;
};

type ItemLine = { productName: string; size: string; qty: number };

type UnassignedOrder = {
  id: string;
  number: number;
  clientName: string;
  measurements: string | null;
  dueDays: number;
  items: ItemLine[];
};

type InProgressOrder = {
  id: string;
  number: number;
  clientName: string;
  cutterName: string;
  items: ItemLine[];
};

export function CuttingScreen({
  role,
  cutters,
  unassigned,
  inProgress,
}: {
  role: Role;
  cutters: CutterStat[];
  unassigned: UnassignedOrder[];
  inProgress: InProgressOrder[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const canEdit = canEditForRole(role);
  const canCutAct = canEdit || role === "CUTTER";

  function take(orderId: string) {
    startTransition(async () => {
      await assignCutter(orderId);
      router.refresh();
    });
  }

  function complete(orderId: string) {
    startTransition(async () => {
      await completeCutting(orderId);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-xs text-muted max-w-2xl">
        {role === "CUTTER"
          ? "Заказы «Неразобранное» ждут раскроя. Возьмите заказ в работу, раскроите по меркам и ткани из карточки товара, затем нажмите «Раскроено»."
          : `Ставка ${cutters.length ? "60 ₴" : ""} за раскроенное изделие в месяц, начисляется по количеству выполненных заказов.`}
      </div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {cutters.map((c) => (
          <Card key={c.id} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar name={c.name} size={40} />
              <div className="font-bold text-sm">{c.name}</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <Stat label="Сегодня" value={c.doneToday} />
              <Stat label="За месяц" value={c.doneMonth} />
              <Stat label="Ср./день" value={c.avgPerDay} />
              <Stat label="В очереди" value={c.inQueue} />
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-row">
              <span className="text-xs text-muted">К выплате</span>
              <span className="font-serif text-lg">
                <Money amount={c.payout} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      {unassigned.length > 0 && (
        <div className="bg-white border-2 border-accent px-5.5 pb-2">
          <div className="py-3 text-[10px] tracking-[0.22em] uppercase text-accent font-extrabold border-b border-border-strong">
            Неразобранное · ждёт закройщика
          </div>
          {unassigned.map((o) => (
            <div key={o.id} className="flex items-center gap-4 py-3.5 border-b border-row last:border-b-0 text-[13px] flex-wrap">
              <span className="font-extrabold w-14">№{o.number}</span>
              <div className="flex-1 min-w-[220px]">
                <div className="font-bold">{o.clientName}</div>
                <div className="text-xs text-muted mt-0.5">
                  {o.items.map((i) => `${i.productName} (${i.size}) × ${i.qty}`).join(", ")}
                </div>
                {o.measurements && <div className="text-xs text-faint mt-0.5">{o.measurements}</div>}
              </div>
              {canCutAct && (
                <Button onClick={() => take(o.id)} disabled={pending}>
                  Взять в работу
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="text-[11px] tracking-[0.22em] uppercase text-muted">В работе у закройщиков</div>
        {inProgress.map((o) => (
          <Card key={o.id} padding="py-4 px-5.5" className="flex items-center gap-4 flex-wrap">
            <span className="font-extrabold w-14">№{o.number}</span>
            <div className="flex-1 min-w-[220px]">
              <div className="font-bold">{o.clientName}</div>
              <div className="text-xs text-muted mt-0.5">
                {o.items.map((i) => `${i.productName} (${i.size}) × ${i.qty}`).join(", ")}
              </div>
            </div>
            <div className="w-[160px]">
              <div className="text-[10px] tracking-[0.14em] uppercase text-faint">Закройщик</div>
              <div className="text-sm font-bold mt-0.5">{o.cutterName}</div>
            </div>
            {canCutAct && (
              <Button onClick={() => complete(o.id)} disabled={pending}>
                Раскроено ✓
              </Button>
            )}
          </Card>
        ))}
        {inProgress.length === 0 && <div className="text-center text-muted text-sm py-6">Никто ничего не кроит прямо сейчас</div>}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-sans font-extrabold text-xl">{value}</div>
      <div className="text-[10px] tracking-[0.1em] uppercase text-faint mt-0.5">{label}</div>
    </div>
  );
}
