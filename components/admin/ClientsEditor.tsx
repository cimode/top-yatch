"use client";

import { useState } from "react";
import ImageManager from "./ImageManager";

/**
 * Editor for the home "Top Clients" photo strip. Reuses ImageManager;
 * order is the display order (no cover concept, so the badge is hidden).
 */
export default function ClientsEditor({
  initial,
  onSave,
  onCancel,
  saving,
  error,
}: {
  initial: string[];
  onSave: (photos: string[]) => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
}) {
  const [photos, setPhotos] = useState<string[]>(initial);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-ivory-50">
          Top Clients · fotos
        </h2>
        <p className="mt-1 text-sm text-plum-300">
          La tira de fotos de clientes felices en la página de inicio. El
          orden aquí es el orden en que aparecen. Si la vacías, se muestran
          las fotos por defecto.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </p>
      )}

      <ImageManager images={photos} onChange={setPhotos} coverLabel={null} />

      <div className="flex items-center gap-3 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={() => onSave(photos)}
          disabled={saving}
          className="cursor-pointer rounded-full bg-gold-500 px-7 py-3 font-sans text-sm font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors hover:bg-gold-400 disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Guardar fotos"}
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
    </div>
  );
}
