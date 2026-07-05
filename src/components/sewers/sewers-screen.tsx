"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Pill } from "@/components/ui/pill";
import { Money } from "@/components/currency/money";
import { Modal } from "@/components/ui/modal";
import { AchievementBadge } from "./achievement-badge";
import { SewerDetailPanel } from "./sewer-detail-panel";
import type { BoardEntry } from "./types";
import type { Role } from "@/generated/prisma/enums";

type LeaderboardPeriod = "day" | "week" | "month" | "year";
const PERIOD_LABEL: Record<LeaderboardPeriod, string> = { day: "Сегодня", week: "Неделя", month: "Месяц", year: "Год" };

function verdict(s: BoardEntry): { label: string; bg: string; fg: string } {
  if (s.overdueCount > 0) return { label: "Поговорить", bg: "#fbe3dd", fg: "#bb3a22" };
  if (s.doneMonth >= 8) return { label: "Похвалить", bg: "#e2ebdf", fg: "#5a7a55" };
  return { label: "Норма", bg: "#efefec", fg: "#82827a" };
}

export function SewersScreen({
  role,
  currentUserId,
  board,
  canEdit,
}: {
  role: Role;
  currentUserId: string;
  board: BoardEntry[];
  canEdit: boolean;
}) {
  const [modalSewer, setModalSewer] = useState<BoardEntry | null>(null);

  if (role === "SEWER") {
    return <SewerSelfView board={board} currentUserId={currentUserId} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        {board.map((s) => {
          const v = verdict(s);
          return (
            <Card key={s.id} className="flex flex-col gap-4 cursor-pointer hover:shadow-md transition-shadow" padding="p-5">
              <button onClick={() => setModalSewer(s)} className="border-0 bg-transparent cursor-pointer text-left flex flex-col gap-4 w-full">
                <div className="flex items-center gap-3">
                  <Avatar name={s.name} size={40} />
                  <div className="flex-1">
                    <div className="font-bold text-sm">{s.name}</div>
                    <div className="text-xs text-muted mt-0.5">{s.overdueCount > 0 ? `${s.overdueCount} просрочки` : "без просрочек"}</div>
                  </div>
                  {canEdit && <Pill label={v.label} bg={v.bg} fg={v.fg} />}
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <MiniStat label="Июнь" value={s.doneMonth} />
                  <MiniStat label="В работе" value={s.inWorkNow} />
                  <MiniStat label="Часов/мес" value={s.hoursMonth} />
                  <MiniStat label="Ср/день" value={s.avgPerDay} />
                </div>
                {canEdit && (
                  <div className="flex justify-between items-center pt-3 border-t border-row">
                    <span className="text-xs text-muted">К выплате</span>
                    <span className="font-serif text-lg">
                      <Money amount={s.payout} />
                    </span>
                  </div>
                )}
                {s.badges.length > 0 && (
                  <div className="flex gap-2 flex-wrap pt-3 border-t border-row">
                    {s.badges.map((b, i) => (
                      <AchievementBadge key={i} tier={b.tier} glyph={b.glyph} count={b.count} label={b.label} />
                    ))}
                  </div>
                )}
              </button>
            </Card>
          );
        })}
      </div>

      {modalSewer && (
        <Modal title={modalSewer.name} onClose={() => setModalSewer(null)} width={620}>
          <SewerDetailPanel sewer={modalSewer} showPayout={canEdit} />
        </Modal>
      )}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-sans font-extrabold text-base">{value}</div>
      <div className="text-[9px] uppercase tracking-wide text-faint mt-0.5">{label}</div>
    </div>
  );
}

function SewerSelfView({ board, currentUserId }: { board: BoardEntry[]; currentUserId: string }) {
  const [focusId, setFocusId] = useState(currentUserId);
  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const focus = board.find((s) => s.id === focusId) ?? board.find((s) => s.id === currentUserId)!;

  const ranked = useMemo(
    () => [...board].sort((a, b) => metricFor(b, period) - metricFor(a, period)),
    [board, period]
  );

  return (
    <div className="flex flex-col gap-6">
      {focusId !== currentUserId && (
        <button
          onClick={() => setFocusId(currentUserId)}
          className="self-start border-0 bg-transparent cursor-pointer text-accent text-xs uppercase tracking-wide font-bold"
        >
          ← Моя карточка
        </button>
      )}
      <Card>
        <SewerDetailPanel sewer={focus} showPayout={false} />
      </Card>

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] tracking-[0.22em] uppercase text-muted">Рейтинг цеха</div>
          <div className="flex gap-3">
            {(Object.keys(PERIOD_LABEL) as LeaderboardPeriod[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`border-0 bg-transparent cursor-pointer text-[11px] uppercase tracking-wide font-bold pb-1 border-b ${
                  period === p ? "text-ink border-accent" : "text-inactive border-transparent"
                }`}
              >
                {PERIOD_LABEL[p]}
              </button>
            ))}
          </div>
        </div>
        <Card padding="px-6 py-1.5">
          {ranked.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setFocusId(s.id)}
              className="w-full border-0 bg-transparent cursor-pointer text-left flex items-center gap-4 py-3 border-b border-row last:border-b-0 hover:bg-hover"
            >
              <span className="font-serif text-xl text-accent w-7">{i + 1}</span>
              <span className="flex-1 font-bold text-sm">
                {s.name} {s.id === currentUserId && <span className="text-accent text-xs font-normal">(вы)</span>}
              </span>
              <span className="text-sm w-16 text-center">{metricFor(s, period)} шт.</span>
              <span className="text-sm w-14 text-center">{s.badges.length} наград</span>
              <span className={`text-xs w-28 text-right ${s.overdueCount > 0 ? "text-danger" : "text-success"}`}>
                {s.overdueCount > 0 ? `${s.overdueCount} просрочки` : "без просрочек"}
              </span>
            </button>
          ))}
        </Card>
      </div>
    </div>
  );
}

function metricFor(s: BoardEntry, period: LeaderboardPeriod): number {
  return { day: s.doneToday, week: s.doneWeek, month: s.doneMonth, year: s.doneYear }[period];
}
