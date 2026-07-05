"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, TextInput, FieldGrid, ChipPicker } from "@/components/ui/field";
import { ProductPhoto } from "./product-photo";
import { CATEGORY_LABEL } from "@/lib/business";
import { createProduct, updateProduct, type ProductInput } from "@/actions/products";
import type { ProductRow } from "./types";

export function ProductFormModal({
  product,
  cutters,
  onClose,
  onSaved,
}: {
  product: ProductRow | null;
  cutters: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<ProductInput["category"]>((product?.category as ProductInput["category"]) ?? "SPORT");
  const [sizesLabel, setSizesLabel] = useState(product?.sizesLabel ?? "XS–L");
  const [price, setPrice] = useState(product?.price ?? 0);
  const [stock, setStock] = useState(product?.stock ?? 0);
  const [photo, setPhoto] = useState<string | null>(product?.photo ?? null);
  const [fabric, setFabric] = useState(product?.fabric ?? "");
  const [fabricUse, setFabricUse] = useState(product?.fabricUse ?? "");
  const [sewTime, setSewTime] = useState(product?.sewTime ?? "");
  const [cutterId, setCutterId] = useState(product?.cutterId ?? "");
  const [colsText, setColsText] = useState(product?.sizeChartCols?.join(", ") ?? "");
  const [rowsText, setRowsText] = useState(
    product?.sizeChartRows?.map((r) => r.join(", ")).join("\n") ?? ""
  );
  const [pending, startTransition] = useTransition();

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function save() {
    const cols = colsText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const rows = rowsText
      .split("\n")
      .map((line) => line.split(",").map((v) => v.trim()))
      .filter((r) => r.length > 1 && r[0]);

    const input: ProductInput = {
      name,
      category,
      sizesLabel,
      price,
      stock,
      photo,
      fabric,
      fabricUse,
      sewTime,
      cutterId: cutterId || null,
      sizeChartCols: cols.length ? cols : undefined,
      sizeChartRows: rows.length ? rows : undefined,
    };
    startTransition(async () => {
      if (product) await updateProduct(product.id, input);
      else await createProduct(input);
      onSaved();
    });
  }

  return (
    <Modal title={product ? "Редактировать товар" : "Новый товар"} onClose={onClose} width={620}>
      <div className="flex gap-4 items-start">
        <div className="w-[140px] shrink-0">
          <ProductPhoto photo={photo} size={100} />
          <div className="flex flex-col gap-1 mt-2">
            <label className="text-[11px] tracking-wide uppercase text-accent cursor-pointer">
              Загрузить фото
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
            {photo && (
              <button onClick={() => setPhoto(null)} className="border-0 bg-transparent cursor-pointer text-[11px] text-muted text-left">
                Удалить фото
              </button>
            )}
          </div>
        </div>
        <div className="flex-1">
          <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2.5">Категория</div>
          <ChipPicker options={["SPORT", "CASUAL"] as const} value={category} onChange={setCategory} labels={CATEGORY_LABEL} />
        </div>
      </div>

      <FieldGrid>
        <Field label="Название">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Размеры">
          <TextInput value={sizesLabel} onChange={(e) => setSizesLabel(e.target.value)} />
        </Field>
        <Field label="Цена">
          <TextInput type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        </Field>
        <Field label="Остаток">
          <TextInput type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} />
        </Field>
        <Field label="Ткань">
          <TextInput value={fabric} onChange={(e) => setFabric(e.target.value)} />
        </Field>
        <Field label="Расход ткани">
          <TextInput value={fabricUse} onChange={(e) => setFabricUse(e.target.value)} />
        </Field>
        <Field label="Время на пошив">
          <TextInput value={sewTime} onChange={(e) => setSewTime(e.target.value)} />
        </Field>
        <Field label="Закройщик">
          <select
            value={cutterId}
            onChange={(e) => setCutterId(e.target.value)}
            className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none"
          >
            <option value="">—</option>
            {cutters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </FieldGrid>

      <Field label="Размерная сетка — колонки (через запятую)">
        <TextInput value={colsText} onChange={(e) => setColsText(e.target.value)} placeholder="Длина, Грудь, Талия, Бёдра" />
      </Field>
      <Field label="Размерная сетка — строки (одна строка на размер: Размер, значение, значение…)">
        <textarea
          value={rowsText}
          onChange={(e) => setRowsText(e.target.value)}
          rows={4}
          placeholder={"XS, 86, 58, 84\nS, 88, 62, 88"}
          className="px-0.5 py-2.5 border-0 border-b border-border-strong bg-transparent font-sans text-sm text-ink outline-none resize-none"
        />
      </Field>

      <div className="flex gap-3 mt-1">
        <Button onClick={save} disabled={pending || !name} className="flex-1">
          {pending ? "Сохраняем…" : "Сохранить"}
        </Button>
        <Button variant="secondary" onClick={onClose} className="flex-1">
          Отмена
        </Button>
      </div>
    </Modal>
  );
}
