"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Pill } from "@/components/ui/pill";
import { Money } from "@/components/currency/money";
import { AchievementBadge } from "./achievement-badge";
import { getSewerDetail, type Period } from "@/actions/sewers";
import { RU_MONTHS_FULL, PERK_STYLE, formatDate } from "@/lib/business";
import type { BoardEntry } from "./types";

const PERIODS: { key: Period; label: string }[] = [
  { key: "day", label: "Сегодня" },
  { key: "week", label: "Неделя" },
  { key: "month", label: "Месяц" },
  { key: "year", label: "Год" },
];

export function SewerDetailPanel({
  sewer,
  showPayout,
  dark,
}: {
  sewer: BoardEntry;
  showPayout: boolean;
  dark?: boolean;
}) {
  const router = useRouter();
  const now = new Date();
  const [period, setPeriod] = useState<Period>("month");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [pending, startTransition] = useTransition();
  const [data, setData] = useState<Awaited<ReturnType<typeof getSewerDetail>> | null>(null);

  useEffect(() => {
    startTransition(async () => {
      const res = await getSewerDetail(sewer.id, period, month, year);
      setData(res);
    });
  }, [sewer.id, period, month, year]);

  const periodCount = { day: sewer.doneToday, week: sewer.doneWeek, month: sewer.doneMonth, year: sewer.doneYear }[period];

  const textMuted = dark ? "text-faint" : "text-muted";
  const border = dark ? "border-[rgba(247,247,245,0.14)]" : "border-row";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3.5">
        <Avatar name={sewer.name} size={44} />
        <div>
          <div className="font-serif text-xl">{sewer.name}</div>
          <div className={`text-xs ${textMuted}`}>
            В работе сейчас: {sewer.inWorkNow} · часов за месяц: {sewer.hoursMonth} · ср./день: {sewer.avgPerDay}
          </div>
        </div>
        {showPayout && (
          <div className="ml-auto text-right">
            <div className={`text-[10px] tracking-[0.14em] uppercase ${textMuted}`}>К выплате</div>
            <div className="font-serif text-xl">
              <Money amount={sewer.payout} />
            </div>
          </div>
        )}
      </div>

      {sewer.badges.length > 0 && (
        <div className="flex gap-3 flex-wrap pt-1">
          {sewer.badges.map((b, i) => (
            <AchievementBadge key={i} tier={b.tier} glyph={b.glyph} count={b.count} label={b.label} />
          ))}
        </div>
      )}

      <div className={`grid grid-cols-4 gap-2 border-t border-b ${border} py-3`}>
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`rounded-lg py-2.5 text-center border-0 cursor-pointer transition-colors ${
              period === p.key ? "bg-accent text-white" : `bg-transparent ${textMuted} hover:bg-hover`
            }`}
          >
            <div className="font-sans font-extrabold text-lg">{{ day: sewer.doneToday, week: sewer.doneWeek, month: sewer.doneMonth, year: sewer.doneYear }[p.key]}</div>
            <div className="text-[10px] uppercase tracking-wide mt-0.5">{p.label}</div>
          </button>
        ))}
      </div>

      {period === "month" && (
        <div className="flex gap-2 flex-wrap -mt-2">
          {RU_MONTHS_FULL.map((m, i) => (
            <button
              key={m}
              onClick={() => setMonth(i + 1)}
              className={`border-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] ${month === i + 1 ? "bg-ink text-paper" : "bg-row text-muted"}`}
            >
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      )}
      {period === "year" && data && (
        <div className="flex gap-2 flex-wrap -mt-2">
          {data.availableYears.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={`border-0 cursor-pointer rounded-full px-3 py-1 text-[11px] ${year === y ? "bg-ink text-paper" : "bg-row text-muted"}`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      <div>
        <div className={`text-[10px] tracking-[0.2em] uppercase ${textMuted} mb-2`}>
          Выполненные заказы {period !== "day" && `(${periodCount})`}
        </div>
        <div className={`flex flex-col ${pending ? "opacity-50" : ""}`}>
          {data?.periodOrders.map((o) => (
            <button
              key={o.id}
              onClick={() => router.push(`/orders?open=${o.number}`)}
              className={`text-left border-0 cursor-pointer bg-transparent hover:bg-hover rounded-lg px-2 -mx-2 py-2 border-b ${border} text-[13px] flex justify-between gap-3`}
            >
              <span>
                №{o.number} · {o.clientName} · {o.items}
              </span>
              <span className="font-serif shrink-0">
                <Money amount={o.sum} />
              </span>
            </button>
          ))}
          {data && data.periodOrders.length === 0 && <div className={`text-xs ${textMuted} py-2`}>Нет выполненных заказов за этот период</div>}
        </div>
      </div>

      <div>
        <div className={`text-[10px] tracking-[0.2em] uppercase ${textMuted} mb-2`}>Сейчас в очереди</div>
        <div className="flex flex-col gap-2">
          {data?.queue.map((o) => (
            <div key={o.id} className={`flex items-center justify-between gap-3 text-[13px] py-1.5 border-b ${border}`}>
              <span>
                №{o.number} · {o.clientName} · {o.items}
              </span>
              <Pill label={o.dueLabel} bg={o.dueBg} fg={o.dueFg} />
            </div>
          ))}
          {data && data.queue.length === 0 && <div className={`text-xs ${textMuted} py-2`}>Очередь пуста</div>}
        </div>
      </div>

      <div>
        <div className={`text-[10px] tracking-[0.2em] uppercase ${textMuted} mb-2`}>История наград и замечаний</div>
        <div className="flex flex-col gap-2">
          {data?.history.map((h) => {
            const [bg, fg] = PERK_STYLE[h.tier] ?? PERK_STYLE.GREEN;
            return (
              <div key={h.id} className={`flex items-center gap-3 text-[13px] py-1.5 border-b ${border}`}>
                <span className={`text-xs ${textMuted} w-[90px] shrink-0`}>{formatDate(h.when)}</span>
                <Pill label={h.label} bg={bg} fg={fg} />
                {h.note && <span className={`text-xs ${textMuted}`}>{h.note}</span>}
              </div>
            );
          })}
          {data && data.history.length === 0 && <div className={`text-xs ${textMuted} py-2`}>Пока нет записей</div>}
        </div>
      </div>
    </div>
  );
}
