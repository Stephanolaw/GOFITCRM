"use client";

export function Modal({
  title,
  onClose,
  children,
  width = 560,
  zIndex = 60,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
  zIndex?: number;
}) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-6 animate-fade-in"
      style={{ zIndex, background: "rgba(27,25,22,0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-h-[92vh] overflow-y-auto bg-white border border-border rounded-[14px] shadow-[0_1px_2px_rgba(27,25,22,0.04)] animate-fade-up"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-ink text-paper px-[30px] py-[22px] flex items-center justify-between sticky top-0">
          <div className="font-sans font-extrabold text-xl">{title}</div>
          <button
            onClick={onClose}
            className="border-0 bg-transparent text-faint hover:text-accent text-2xl leading-none cursor-pointer"
          >
            ×
          </button>
        </div>
        <div className="px-[30px] py-[26px] flex flex-col gap-[18px]">{children}</div>
      </div>
    </div>
  );
}
