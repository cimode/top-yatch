"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Upload, X } from "lucide-react";
import { upload } from "@vercel/blob/client";
import {
  isVideoSrc,
  normalizeInstagram,
  type ClientMedia,
} from "@/data/catalog";

/**
 * Editor for the Top Clients media list. Each tile is an image or .mp4
 * video plus an optional Instagram handle (shown as "@handle" on the site).
 * Uploads go client-side to Vercel Blob so large videos bypass the 4.5 MB
 * serverless body limit; a URL can also be pasted.
 */
export default function ClientsMediaManager({
  media,
  onChange,
}: {
  media: ClientMedia[];
  onChange: (next: ClientMedia[]) => void;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function addSrc(src: string) {
    onChange([...media, { src }]);
  }
  function removeAt(i: number) {
    onChange(media.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= media.length) return;
    const next = [...media];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  function setInstagramAt(i: number, value: string) {
    onChange(
      media.map((m, idx) => (idx === i ? { ...m, instagram: value } : m)),
    );
  }
  function normalizeAt(i: number) {
    onChange(
      media.map((m, idx) => {
        if (idx !== i) return m;
        const ig = normalizeInstagram(m.instagram ?? "");
        return ig ? { ...m, instagram: ig } : { src: m.src };
      }),
    );
  }

  function addUrl() {
    const u = urlInput.trim();
    if (!u) return;
    // Must be an https URL or a local /public path (http:// would be blocked
    // as mixed content on the live https site).
    if (!(u.startsWith("/") || /^https:\/\/.+/i.test(u))) {
      setError("La URL debe empezar por https:// (o ser una ruta local que empiece por /).");
      return;
    }
    setError(null);
    addSrc(u);
    setUrlInput("");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        contentType: file.type,
      });
      addSrc(blob.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo subir el archivo. Configura Vercel Blob, o pega una URL.",
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      {media.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media.map((item, i) => (
            <li
              key={`${item.src}-${i}`}
              className="overflow-hidden rounded-xl bg-plum-950/40 ring-1 ring-white/10"
            >
              <div className="group relative">
                {isVideoSrc(item.src) ? (
                  <video
                    src={`${item.src}#t=0.1`}
                    preload="metadata"
                    playsInline
                    controls
                    className="aspect-[4/3] w-full bg-plum-950 object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.src}
                    alt={`Elemento ${i + 1}`}
                    className="aspect-[4/3] w-full bg-plum-950 object-cover"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-plum-950/70 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label="Mover antes"
                      className="grid h-7 w-7 place-items-center rounded-md bg-white/10 text-ivory-50 disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === media.length - 1}
                      aria-label="Mover después"
                      className="grid h-7 w-7 place-items-center rounded-md bg-white/10 text-ivory-50 disabled:opacity-30"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAt(i)}
                    aria-label="Quitar"
                    className="grid h-7 w-7 place-items-center rounded-md bg-red-500/80 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Per-item Instagram handle */}
              <div className="flex items-center gap-1.5 p-2">
                <span className="font-sans text-sm text-plum-300">@</span>
                <input
                  type="text"
                  value={item.instagram ?? ""}
                  onChange={(e) => setInstagramAt(i, e.target.value)}
                  onBlur={() => normalizeAt(i)}
                  placeholder="instagram (usuario o URL)"
                  className="w-full rounded-md border border-white/10 bg-plum-950/60 px-2 py-1.5 text-sm text-ivory-50 outline-none focus:border-gold-400/60"
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-plum-300">
          Aún no hay contenido.
        </p>
      )}

      {/* Add controls */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/mp4"
          onChange={onFile}
          className="hidden"
          id="clients-media-upload"
        />
        <label
          htmlFor="clients-media-upload"
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-300/40 px-5 py-2.5 font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-gold-300 uppercase transition-colors hover:bg-gold-500/10 aria-disabled:opacity-50"
          aria-disabled={uploading}
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Subiendo…" : "Subir archivo"}
        </label>

        <div className="flex flex-1 items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="…o pega una URL (imagen o .mp4)"
            className="w-full rounded-xl border border-white/15 bg-plum-950/60 px-4 py-2.5 text-sm text-ivory-50 outline-none focus:border-gold-400/60"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
          />
          <button
            type="button"
            onClick={addUrl}
            className="shrink-0 cursor-pointer rounded-full border border-white/15 px-4 py-2.5 text-sm text-ivory-50 transition-colors hover:border-white/35"
          >
            Añadir
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
