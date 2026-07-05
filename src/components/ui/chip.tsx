export function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer border-0 bg-transparent rounded-md py-1.5 px-0 font-sans text-[11px] tracking-[0.18em] uppercase font-bold border-b transition-colors ${
        active ? "text-ink border-accent" : "text-inactive border-transparent"
      }`}
    >
      {label}
    </button>
  );
}
