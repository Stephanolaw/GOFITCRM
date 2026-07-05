export function Card({
  children,
  className = "",
  padding = "p-7",
}: {
  children: React.ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <div
      className={`bg-white border border-border rounded-[14px] shadow-[0_1px_2px_rgba(27,25,22,0.04)] ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function DarkPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-ink text-paper relative overflow-hidden ${className}`}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(700px 400px at 90% 0%, rgba(194,71,46,0.25) 0%, rgba(194,71,46,0) 60%)",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] tracking-[0.22em] uppercase text-muted">{children}</div>
  );
}
