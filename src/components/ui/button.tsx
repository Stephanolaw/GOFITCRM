import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger";

const base =
  "cursor-pointer rounded-[10px] font-sans text-[11px] tracking-[0.2em] uppercase font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  primary: "border-0 bg-ink text-paper hover:bg-accent px-5 py-3.5",
  secondary:
    "border border-border-strong bg-transparent text-muted hover:border-ink hover:text-ink px-5 py-3.5",
  danger: "border-0 bg-danger text-paper hover:brightness-95 px-5 py-3.5",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
