import { initials } from "@/lib/business";

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div
      className="shrink-0 rounded-full border border-avatar-border text-avatar-fg flex items-center justify-center font-extrabold"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials(name)}
    </div>
  );
}
