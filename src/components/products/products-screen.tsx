"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Money } from "@/components/currency/money";
import { ProductPhoto } from "./product-photo";
import { ProductFormModal } from "./product-form-modal";
import { CustomOrderModal } from "./custom-order-modal";
import { CATEGORY_LABEL, stockStatus } from "@/lib/business";
import type { ProductRow } from "./types";

export function ProductsScreen({
  products,
  cutters,
  canEdit,
  showPrices,
}: {
  products: ProductRow[];
  cutters: { id: string; name: string }[];
  canEdit: boolean;
  showPrices: boolean;
}) {
  const router = useRouter();
  const [viewing, setViewing] = useState<ProductRow | null>(null);
  const [editing, setEditing] = useState<ProductRow | null | "new">(null);
  const [customizing, setCustomizing] = useState<ProductRow | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <div className="text-xs text-muted">{products.length} товаров в каталоге</div>
        {canEdit && <Button onClick={() => setEditing("new")}>+ Новый товар</Button>}
      </div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
        {products.map((p) => {
          const stock = stockStatus(p.stock);
          return (
            <Card key={p.id} padding="p-4" className="flex flex-col gap-3">
              <button onClick={() => setViewing(p)} className="border-0 bg-transparent cursor-pointer p-0 text-left">
                <ProductPhoto photo={p.photo} size={160} />
              </button>
              <div>
                <div className="text-[10px] tracking-[0.14em] uppercase text-faint">
                  {CATEGORY_LABEL[p.category]} · {p.sizesLabel}
                </div>
                <div className="flex justify-between items-baseline mt-1">
                  <button onClick={() => setViewing(p)} className="border-0 bg-transparent cursor-pointer p-0 font-bold text-sm text-left hover:text-accent">
                    {p.name}
                  </button>
                  {showPrices && (
                    <span className="font-serif text-base">
                      <Money amount={p.price} />
                    </span>
                  )}
                </div>
              </div>
              <div className="text-xs text-muted flex flex-col gap-1">
                <span>Ткань: {p.fabric}</span>
                <span>Расход: {p.fabricUse}</span>
                <span>Пошив: {p.sewTime}</span>
                {p.cutterName && <span>Закройщик: {p.cutterName}</span>}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Остаток: {p.stock}</span>
                <Pill label={stock.label} bg={stock.bg} fg={stock.fg} />
              </div>
              {canEdit && (
                <div className="flex gap-2 mt-1">
                  <button
                    onClick={() => setCustomizing(p)}
                    className="flex-1 border border-border-strong cursor-pointer rounded-[8px] py-2 bg-transparent text-ink text-[10px] tracking-[0.1em] uppercase font-bold hover:border-ink"
                  >
                    Индив. пошив
                  </button>
                  <button
                    onClick={() => setEditing(p)}
                    className="flex-1 border-0 cursor-pointer rounded-[8px] py-2 bg-ink text-paper text-[10px] tracking-[0.1em] uppercase font-bold hover:bg-accent"
                  >
                    Изменить
                  </button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)} width={520}>
          <ProductPhoto photo={viewing.photo} size={220} />
          {showPrices && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Цена</span>
              <span className="font-serif text-2xl">
                <Money amount={viewing.price} />
              </span>
            </div>
          )}
          <div className="flex flex-col border-t border-row">
            <FactRow label="Категория" value={CATEGORY_LABEL[viewing.category]} />
            <FactRow label="Размеры" value={viewing.sizesLabel} />
            <FactRow label="Ткань" value={viewing.fabric} />
            <FactRow label="Расход ткани" value={viewing.fabricUse} />
            <FactRow label="Время на пошив" value={viewing.sewTime} />
            {viewing.cutterName && <FactRow label="Закройщик" value={viewing.cutterName} />}
            <FactRow label="Остаток" value={String(viewing.stock)} last />
          </div>

          {viewing.sizeChartCols && viewing.sizeChartRows && (
            <div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2">Размерная сетка (см)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left py-1.5 pr-3 border-b border-border-strong text-faint text-xs uppercase tracking-wide">Размер</th>
                      {viewing.sizeChartCols.map((c, i) => (
                        <th key={i} className="text-left py-1.5 pr-3 border-b border-border-strong text-faint text-xs uppercase tracking-wide">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {viewing.sizeChartRows.map((row, i) => (
                      <tr key={i}>
                        {row.map((v, j) => (
                          <td key={j} className={`py-1.5 pr-3 border-b border-row ${j === 0 ? "font-bold" : ""}`}>
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {canEdit && (
              <>
                <Button
                  onClick={() => {
                    setCustomizing(viewing);
                    setViewing(null);
                  }}
                  variant="secondary"
                  className="flex-1"
                >
                  Индив. пошив
                </Button>
                <Button
                  onClick={() => {
                    setEditing(viewing);
                    setViewing(null);
                  }}
                  className="flex-1"
                >
                  Изменить
                </Button>
              </>
            )}
          </div>
        </Modal>
      )}

      {editing && (
        <ProductFormModal
          product={editing === "new" ? null : editing}
          cutters={cutters}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      {customizing && (
        <CustomOrderModal
          product={customizing}
          onClose={() => setCustomizing(null)}
          onSaved={() => {
            setCustomizing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function FactRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex justify-between py-2.5 text-[13px] ${!last ? "border-b border-row" : ""}`}>
      <span className="text-muted">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
