import { PERK_STYLE } from "@/lib/business";

export function AchievementBadge({
  tier,
  glyph,
  count,
  label,
}: {
  tier: string;
  glyph: string;
  count: number;
  label: string;
}) {
  const [bg, fg, dot, hi] = PERK_STYLE[tier] ?? PERK_STYLE.GREEN;
  return (
    <div className="flex flex-col items-center gap-1.5 w-16" title={label}>
      <div
        className="relative rounded-full"
        style={{
          width: 34,
          height: 34,
          background: `radial-gradient(circle at 35% 28%, ${hi}, ${dot})`,
          boxShadow: "inset 0 -2px 3px rgba(0,0,0,.25), 0 1px 2px rgba(0,0,0,.18)",
        }}
      >
        <div className="w-full h-full flex items-center justify-center text-white text-sm" style={{ textShadow: "0 1px 1px rgba(0,0,0,0.3)" }}>
          {glyph}
        </div>
        {count > 1 && (
          <div
            className="absolute -top-1 -right-1 rounded-full flex items-center justify-center text-[9px] font-extrabold"
            style={{ width: 16, height: 16, background: bg, color: fg, border: "1px solid white" }}
          >
            {count}
          </div>
        )}
      </div>
      <div className="text-[9px] text-center leading-tight text-muted">{label}</div>
    </div>
  );
}
