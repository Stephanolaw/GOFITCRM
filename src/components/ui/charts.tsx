export function MonthBarChart({
  data,
}: {
  data: { label: string; value: string; height: number; color: string; valueColor: string }[];
}) {
  return (
    <div className="flex items-end gap-3.5" style={{ height: 160 }}>
      {data.map((m, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2.5 h-full justify-end">
          <div className="text-[11px] font-bold" style={{ color: m.valueColor }}>
            {m.value}
          </div>
          <div className="w-full max-w-[40px]" style={{ height: m.height, background: m.color }} />
          <div className="text-[11px] tracking-[0.1em] uppercase text-faint">{m.label}</div>
        </div>
      ))}
    </div>
  );
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: { color: string; percent: number }[];
  centerValue: string;
  centerLabel: string;
}) {
  const stops = segments
    .reduce<{ end: number; parts: string[] }>(
      (state, s) => {
        const end = state.end + s.percent;
        return { end, parts: [...state.parts, `${s.color} ${state.end}% ${end}%`] };
      },
      { end: 0, parts: [] }
    )
    .parts.join(", ");
  return (
    <div
      className="rounded-full flex items-center justify-center"
      style={{ width: 136, height: 136, background: `conic-gradient(${stops})` }}
    >
      <div className="rounded-full bg-white flex flex-col items-center justify-center" style={{ width: 92, height: 92 }}>
        <div className="font-sans font-extrabold text-xl">{centerValue}</div>
        <div className="text-[10px] tracking-[0.16em] uppercase text-faint">{centerLabel}</div>
      </div>
    </div>
  );
}

export function ShareBar({ label, percent, color }: { label: string; percent: number; color: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-[13px]">
        <span>{label}</span>
        <span className="font-bold">{percent.toFixed(0)}%</span>
      </div>
      <div className="h-2 rounded-full bg-row overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${percent}%`, background: color }} />
      </div>
    </div>
  );
}
