"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { STANDARD_INCLUSIONS, type IncludedItem, type Yacht } from "@/data/catalog";
import type { YachtInput } from "@/lib/yacht-form";
import ImageManager from "./ImageManager";

export default function YachtEditor({
  yacht,
  onSave,
  onCancel,
  saving,
  errors,
}: {
  yacht: Yacht | null;
  onSave: (draft: YachtInput) => void;
  onCancel: () => void;
  saving: boolean;
  errors: string[] | null;
}) {
  const isNew = yacht === null;
  const [name, setName] = useState(yacht?.name ?? "");
  const [lengthFt, setLengthFt] = useState(yacht ? String(yacht.lengthFt) : "");
  const [price4h, setPrice4h] = useState(yacht ? String(yacht.price4h) : "");
  const [maxGuests, setMaxGuests] = useState(
    yacht ? String(yacht.maxGuests) : "13",
  );
  const [minHours, setMinHours] = useState(yacht ? String(yacht.minHours) : "4");
  const [location, setLocation] = useState(yacht?.location ?? "Miami, FL");
  const [tagline, setTagline] = useState(yacht?.tagline ?? "");
  const [description, setDescription] = useState(yacht?.description ?? "");
  const [note, setNote] = useState(yacht?.note ?? "");
  const [included, setIncluded] = useState<IncludedItem[]>(
    yacht?.included ?? STANDARD_INCLUSIONS.map((x) => ({ ...x })),
  );
  const [images, setImages] = useState<string[]>(yacht?.images ?? []);

  function setIncludedAt(i: number, patch: Partial<IncludedItem>) {
    setIncluded((prev) =>
      prev.map((x, idx) => (idx === i ? { ...x, ...patch } : x)),
    );
  }
  function addInclusion(item: IncludedItem = { label: "", emoji: "✦" }) {
    setIncluded((prev) => [...prev, item]);
  }
  function removeInclusion(i: number) {
    setIncluded((prev) => prev.filter((_, idx) => idx !== i));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      slug: yacht?.slug,
      name,
      lengthFt,
      price4h,
      maxGuests,
      minHours,
      location,
      tagline,
      description,
      note,
      included: included
        .map((x) => ({ label: x.label.trim(), emoji: x.emoji.trim() || "✦" }))
        .filter((x) => x.label),
      images,
    });
  }

  const suggestionsToAdd = STANDARD_INCLUSIONS.filter(
    (s) => !included.some((i) => i.label.toLowerCase() === s.label.toLowerCase()),
  );

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-ivory-50">
          {isNew ? "Nuevo yate" : `Editar · ${yacht?.name}`}
        </h2>
        {!isNew && (
          <span className="ty-overline text-[10px] text-plum-300">
            slug: {yacht?.slug}
          </span>
        )}
      </div>

      {errors && errors.length > 0 && (
        <ul className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {errors.map((e) => (
            <li key={e}>• {e}</li>
          ))}
        </ul>
      )}

      {/* Core fields */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Nombre del yate" required>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            placeholder="Azimut"
          />
        </Field>
        <Field label="Tamaño (pies)" required>
          <input
            type="number"
            min={1}
            value={lengthFt}
            onChange={(e) => setLengthFt(e.target.value)}
            className={inputCls}
            placeholder="60"
          />
        </Field>
        <Field label="Precio · 4 h (USD)" required>
          <input
            type="number"
            min={0}
            value={price4h}
            onChange={(e) => setPrice4h(e.target.value)}
            className={inputCls}
            placeholder="1400"
          />
        </Field>
        <Field label="Ubicación">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputCls}
            placeholder="Miami, FL"
          />
        </Field>
        <Field label="Máx. personas" required>
          <input
            type="number"
            min={1}
            value={maxGuests}
            onChange={(e) => setMaxGuests(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Tiempo mínimo (horas)" required>
          <input
            type="number"
            min={1}
            value={minHours}
            onChange={(e) => setMinHours(e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="Tagline (frase corta)">
        <input
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className={inputCls}
          placeholder="Italian elegance — ask about the pink edition."
        />
      </Field>

      <Field label="Descripción">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className={`${inputCls} resize-y`}
        />
      </Field>

      <Field label="Nota opcional (cursiva en la ficha)">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={inputCls}
          placeholder="Pink edition available on request."
        />
      </Field>

      {/* Included */}
      <div>
        <label className="ty-overline mb-2 block text-[10px] text-plum-200">
          Qué incluye
        </label>
        <div className="space-y-2">
          {included.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={item.emoji}
                onChange={(e) => setIncludedAt(i, { emoji: e.target.value })}
                aria-label="Emoji"
                placeholder="✦"
                maxLength={8}
                className={`${inputCls} max-w-14 shrink-0 text-center`}
              />
              <input
                value={item.label}
                onChange={(e) => setIncludedAt(i, { label: e.target.value })}
                aria-label="Descripción"
                placeholder="Ej. Fuel"
                className={`${inputCls} min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={() => removeInclusion(i)}
                aria-label="Quitar"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/5 text-plum-200 hover:text-red-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addInclusion()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-ivory-50 hover:border-white/35"
          >
            <Plus className="h-3.5 w-3.5" /> Añadir ítem
          </button>
          {suggestionsToAdd.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => addInclusion({ ...s })}
              className="rounded-full border border-gold-300/30 px-3 py-1.5 text-xs text-gold-300 hover:bg-gold-500/10"
            >
              + {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Images */}
      <div>
        <label className="ty-overline mb-2 block text-[10px] text-plum-200">
          Fotos
        </label>
        <ImageManager images={images} onChange={setImages} />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t border-white/10 pt-6">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-full bg-gold-500 px-7 py-3 font-sans text-sm font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors hover:bg-gold-400 disabled:opacity-50"
        >
          {saving ? "Guardando…" : isNew ? "Crear yate" : "Guardar cambios"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="cursor-pointer rounded-full border border-white/15 px-7 py-3 font-sans text-sm tracking-[0.12em] text-plum-100 uppercase hover:border-white/35 disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/15 bg-plum-950/60 px-4 py-2.5 text-ivory-50 outline-none focus:border-gold-400/60";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="ty-overline mb-2 block text-[10px] text-plum-200">
        {label}
        {required && <span className="ml-1 text-gold-400">*</span>}
      </span>
      {children}
    </label>
  );
}
