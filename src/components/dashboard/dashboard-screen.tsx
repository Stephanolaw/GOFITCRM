"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, DarkPanel, Eyebrow } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Money } from "@/components/currency/money";
import { Pill } from "@/components/ui/pill";
import { DonutChart } from "@/components/ui/charts";
import { orderStatusStyle } from "@/lib/business";

type Kpi = { label: string; value: number; delta: { text: string; positive: boolean }; isCount?: boolean };
type MonthDatum = { label: string; revenue: number; isCurrent: boolean; maxRevenue: number };
type ChannelDatum = { label: string; share: number };
type RecentOrder = {
  number: number;
  client: string;
  channel: string;
  sum: number;
  status: string;
  statusRaw: string;
};

const CHANNEL_COLORS = ["#c2472e", "#8a713f", "#5a7a55"];

function KpiValue({ kpi }: { kpi: Kpi }) {
  if (kpi.isCount) return <>{kpi.value}</>;
  return <Money amount={kpi.value} />;
}

export function DashboardScreen({
  monthLabel,
  kpis,
  months,
  channels,
  totalOrders,
  recentOrders,
}: {
  monthLabel: string;
  kpis: Kpi[];
  months: MonthDatum[];
  channels: ChannelDatum[];
  totalOrders: number;
  recentOrders: RecentOrder[];
}) {
  const [variant, setVariant] = useState<1 | 2 | 3>(1);

  return (
    <div className="flex flex-col gap-6.5">
      <div className="flex gap-5.5 flex-wrap">
        <Chip label="Вариант 1" active={variant === 1} onClick={() => setVariant(1)} />
        <Chip label="Вариант 2" active={variant === 2} onClick={() => setVariant(2)} />
        <Chip label="Вариант 3" active={variant === 3} onClick={() => setVariant(3)} />
      </div>

      {variant === 1 && (
        <Card padding="p-0" className="grid" >
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            {kpis.map((k, i) => (
              <div
                key={i}
                className="text-left px-7 py-[30px] flex flex-col gap-3 border-r border-border last:border-r-0"
              >
                <div className="text-[11px] tracking-[0.22em] uppercase text-muted">{k.label}</div>
                <div className="font-sans font-extrabold text-[30px] text-ink">
                  <KpiValue kpi={k} />
                </div>
                <div className="text-xs font-bold" style={{ color: k.delta.positive ? "#5a7a55" : "#bb3a22" }}>
                  {k.delta.text}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {variant === 2 && (
        <DarkPanel className="px-10 py-11 flex gap-10 flex-wrap items-end">
          <div className="flex-1 min-w-[240px]">
            <div className="text-[11px] tracking-[0.3em] uppercase text-accent">
              Чистая прибыль · {monthLabel}
            </div>
            <div className="font-serif text-[64px] mt-3.5 tracking-wide">
              <Money amount={kpis[2].value} />
            </div>
            <div className="text-[13px] font-bold mt-2" style={{ color: kpis[2].delta.positive ? "#9dbb9a" : "#e2a091" }}>
              {kpis[2].delta.text} к прошлому месяцу
            </div>
          </div>
          {kpis.filter((_, i) => i !== 2).map((k, i) => (
            <div
              key={i}
              className="border text-left px-6 py-4.5"
              style={{ borderColor: "rgba(247,247,245,0.2)" }}
            >
              <div className="text-[11px] tracking-[0.2em] uppercase text-faint">{k.label}</div>
              <div className="font-sans font-extrabold text-xl mt-2">
                <KpiValue kpi={k} />
              </div>
            </div>
          ))}
        </DarkPanel>
      )}

      {variant === 3 && (
        <Card padding="px-8.5 py-1.5">
          {kpis.map((k, i) => (
            <div
              key={i}
              className="w-full text-left flex items-baseline gap-5 py-5.5 px-1.5 border-b border-row last:border-b-0"
            >
              <div className="flex-1 text-xs tracking-[0.2em] uppercase text-muted">{k.label}</div>
              <div className="font-serif text-4xl text-ink">
                <KpiValue kpi={k} />
              </div>
              <div className="w-[100px] text-right text-xs font-bold" style={{ color: k.delta.positive ? "#5a7a55" : "#bb3a22" }}>
                {k.delta.text}
              </div>
            </div>
          ))}
        </Card>
      )}

      <div className="grid gap-5.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        <Card>
          <Eyebrow>Выручка по месяцам</Eyebrow>
          <div className="flex items-end gap-3.5 mt-6" style={{ height: 160 }}>
            {months.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2.5 h-full justify-end">
                <div className="text-[11px] font-bold" style={{ color: m.isCurrent ? "#c2472e" : "#1b1916" }}>
                  <Money amount={m.revenue} />
                </div>
                <div
                  className="w-full max-w-[40px]"
                  style={{
                    height: Math.max(6, (m.revenue / m.maxRevenue) * 130),
                    background: m.isCurrent ? "#c2472e" : "#e8e8e4",
                  }}
                />
                <div className="text-[11px] tracking-[0.1em] uppercase text-faint">{m.label}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <Eyebrow>Каналы продаж</Eyebrow>
          <div className="flex items-center gap-7 flex-wrap mt-6">
            <DonutChart
              segments={channels.map((c, i) => ({ color: CHANNEL_COLORS[i % CHANNEL_COLORS.length], percent: c.share }))}
              centerValue={String(totalOrders)}
              centerLabel="заказов"
            />
            <div className="flex flex-col flex-1 min-w-[170px]">
              {channels.map((c, i) => (
                <div key={i} className="flex items-center gap-3 text-[13px] py-2.5 border-b border-row last:border-b-0">
                  <span className="w-2 h-2" style={{ background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                  <span className="flex-1">{c.label}</span>
                  <span className="font-serif text-base">{c.share}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <Eyebrow>Последние заказы</Eyebrow>
          <Link
            href="/orders"
            className="border-0 bg-transparent cursor-pointer font-sans text-[11px] tracking-[0.18em] uppercase font-bold text-accent"
          >
            Все заказы →
          </Link>
        </div>
        <div className="flex flex-col">
          {recentOrders.map((o) => {
            const style = orderStatusStyle(o.statusRaw);
            return (
              <div
                key={o.number}
                className="flex items-center gap-4 py-3.5 border-b border-row last:border-b-0 text-[13px] flex-wrap"
              >
                <span className="font-extrabold w-[60px]">№{o.number}</span>
                <span className="flex-1 min-w-[140px]">{o.client}</span>
                <span className="text-muted w-[90px]">{o.channel}</span>
                <span className="font-serif text-[15px] w-[100px] text-right">
                  <Money amount={o.sum} />
                </span>
                <span className="w-[104px] text-center">
                  <Pill label={o.status} bg={style.bg} fg={style.fg} />
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
