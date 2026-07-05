"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, TextInput, TextArea, FieldGrid } from "@/components/ui/field";
import { Money } from "@/components/currency/money";
import { createCustomOrder } from "@/actions/products";
import type { ProductRow } from "./types";

export function CustomOrderModal({
  product,
  onClose,
  onSaved,
}: {
  product: ProductRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [height, setHeight] = useState("");
  const [wishes, setWishes] = useState("");
  const [pending, startTransition] = useTransition();

  const price = Math.round(product.price * 1.2);

  function save() {
    startTransition(async () => {
      await createCustomOrder({ productId: product.id, clientName, phone, bust, waist, hips, height, wishes });
      onSaved();
    });
  }

  return (
    <Modal title={`Индивидуальный пошив · ${product.name}`} onClose={onClose} width={560}>
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted">Цена с наценкой за индивидуальный пошив (+20%)</span>
        <span className="font-serif text-xl">
          <Money amount={price} />
        </span>
      </div>
      <FieldGrid>
        <Field label="Клиент">
          <TextInput value={clientName} onChange={(e) => setClientName(e.target.value)} />
        </Field>
        <Field label="Телефон">
          <TextInput value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="ОГ (грудь), см">
          <TextInput value={bust} onChange={(e) => setBust(e.target.value)} />
        </Field>
        <Field label="ОТ (талия), см">
          <TextInput value={waist} onChange={(e) => setWaist(e.target.value)} />
        </Field>
        <Field label="ОБ (бёдра), см">
          <TextInput value={hips} onChange={(e) => setHips(e.target.value)} />
        </Field>
        <Field label="Рост, см">
          <TextInput value={height} onChange={(e) => setHeight(e.target.value)} />
        </Field>
      </FieldGrid>
      <Field label="Пожелания по фасону">
        <TextArea rows={2} value={wishes} onChange={(e) => setWishes(e.target.value)} />
      </Field>
      <div className="flex gap-3 mt-1">
        <Button onClick={save} disabled={pending || !clientName || !phone} className="flex-1">
          {pending ? "Создаём…" : "Создать заказ"}
        </Button>
        <Button variant="secondary" onClick={onClose} className="flex-1">
          Отмена
        </Button>
      </div>
    </Modal>
  );
}
