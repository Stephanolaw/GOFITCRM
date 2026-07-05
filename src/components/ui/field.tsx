"use client";

import type { InputHTMLAttributes } from "react";

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[10px] tracking-[0.2em] uppercase text-muted">{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none focus:border-accent ${props.className ?? ""}`}
    />
  );
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  return (
    <textarea
      {...props}
      className={`px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none focus:border-accent resize-none ${props.className ?? ""}`}
    />
  );
}

export function FieldGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-x-[22px] gap-y-3.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
      {children}
    </div>
  );
}

export function ChipPicker<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  labels: Record<T, string>;
}) {
  return (
    <div className="flex gap-4 flex-wrap">
      {options.map((opt) => (
        <button
          type="button"
          key={opt}
          onClick={() => onChange(opt)}
          className={`cursor-pointer border-0 bg-transparent rounded-md py-1 px-0 font-sans text-[11px] tracking-[0.16em] uppercase font-bold border-b transition-colors ${
            value === opt ? "text-ink border-accent" : "text-inactive border-transparent"
          }`}
        >
          {labels[opt]}
        </button>
      ))}
    </div>
  );
}
