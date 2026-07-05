"use client";

import { useState } from "react";

export function SearchPicker<T>({
  placeholder,
  items,
  getLabel,
  getSublabel,
  onPick,
  limit = 6,
}: {
  placeholder: string;
  items: T[];
  getLabel: (item: T) => string;
  getSublabel?: (item: T) => string;
  onPick: (item: T) => void;
  limit?: number;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = q ? items.filter((i) => getLabel(i).toLowerCase().includes(q)) : items;
  const shown = matches.slice(0, limit);

  return (
    <div className="flex flex-col gap-2">
      <input
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
      />
      <div className="flex flex-col gap-1 max-h-[180px] overflow-y-auto">
        {shown.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              onPick(item);
              setQuery("");
            }}
            className="text-left border-0 cursor-pointer bg-row hover:bg-hover rounded-md px-3 py-2 font-sans text-[13px] flex justify-between gap-2"
          >
            <span>{getLabel(item)}</span>
            {getSublabel && <span className="text-muted">{getSublabel(item)}</span>}
          </button>
        ))}
        {matches.length > limit && (
          <div className="text-xs text-faint px-1">Уточните запрос — совпадений: {matches.length}</div>
        )}
        {matches.length === 0 && <div className="text-xs text-faint px-1">Ничего не найдено</div>}
      </div>
    </div>
  );
}
