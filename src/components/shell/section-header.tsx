import { CurrencySwitcher } from "@/components/currency/currency-switcher";

export function SectionHeader({ title }: { title: string }) {
  const today = new Date().toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return (
    <div className="flex items-end justify-between gap-3 flex-wrap border-b border-border-strong pb-5">
      <div>
        <div className="text-[11px] tracking-[0.3em] uppercase text-accent mb-2">
          GoFit Women CRM
        </div>
        <h1 className="m-0 font-sans font-extrabold text-[30px] tracking-wide">{title}</h1>
      </div>
      <div className="flex items-center gap-5">
        <CurrencySwitcher />
        <div className="text-xs tracking-[0.12em] uppercase text-muted capitalize">{today}</div>
      </div>
    </div>
  );
}
