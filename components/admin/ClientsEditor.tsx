"use client";

import { useState } from "react";
import type { ClientMedia } from "@/data/catalog";
import ClientsMediaManager from "./ClientsMediaManager";

/**
 * Editor for the home "Top Clients" strip. Each tile is an image or .mp4
 * video with an optional Instagram handle; order is the display order.
 */
export default function ClientsEditor({
  initial,
  onSave,
  onCancel,
  saving,
  error,
}: {
  initial: ClientMedia[];
  onSave: (media: ClientMedia[]) => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
}) {
  const [media, setMedia] = useState<ClientMedia[]>(initial);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-ivory-50">
          Top Clients · fotos y videos
        </h2>
        <p className="mt-1 text-sm text-plum-300">
          La tira de clientes felices en la página de inicio. Acepta fotos y
          videos .mp4 (en la web, los videos arrancan detenidos y suenan al
          pulsar play). Añade el perfil de Instagram de cada cliente para que
          aparezca como “@usuario” y enlace a su perfil. El orden aquí es el
          orden en que aparecen. Si la vacías, se muestra el contenido por
          defecto.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </p>
      )}

      <ClientsMediaManager media={media} onChange={setMedia} />

      <div className="flex items-center gap-3 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={() => onSave(media)}
          disabled={saving}
          className="cursor-pointer rounded-full bg-gold-500 px-7 py-3 font-sans text-sm font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors hover:bg-gold-400 disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Guardar"}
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
