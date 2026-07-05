export function Pill({
  label,
  bg,
  fg,
  onClick,
  as = "span",
}: {
  label: string;
  bg: string;
  fg: string;
  onClick?: () => void;
  as?: "span" | "button";
}) {
  const cls =
    "inline-block rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase font-extrabold text-center";
  if (as === "button") {
    return (
      <button
        onClick={onClick}
        className={`${cls} border-0 cursor-pointer transition-[filter] hover:brightness-95`}
        style={{ background: bg, color: fg }}
      >
        {label}
      </button>
    );
  }
  return (
    <span className={cls} style={{ background: bg, color: fg }}>
      {label}
    </span>
  );
}
