"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Upload, X } from "lucide-react";
import { upload } from "@vercel/blob/client";
import { isVideoSrc } from "@/data/catalog";

/**
 * Edits an ordered media list. The first item is the cover (it leads the
 * carousel). Media can be added by uploading (→ Vercel Blob, client-side so
 * large files bypass the 4.5 MB function limit) or by pasting a URL; both
 * end up as plain strings. With `allowVideos`, .mp4 is accepted too.
 */
export default function ImageManager({
  images,
  onChange,
  coverLabel = "Portada",
  allowVideos = false,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  /** Badge on the first item; pass null to hide (e.g. unordered galleries). */
  coverLabel?: string | null;
  /** Allow .mp4 video uploads/URLs alongside images. */
  allowVideos?: boolean;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const noun = allowVideos ? "archivo" : "foto";

  function addUrl() {
    const u = urlInput.trim();
    if (!u) return;
    // Must be an https URL or a local /public path — an http:// image would
    // be blocked as mixed content on the live (https) site.
    const valid = u.startsWith("/") || /^https:\/\/.+/i.test(u);
    if (!valid) {
      setError(
        "La URL debe empezar por https:// (o ser una ruta local que empiece por /).",
      );
      return;
    }
    setError(null);
    onChange([...images, u]);
    setUrlInput("");
  }

  function removeAt(i: number) {
    onChange(images.filter((_, idx) => idx !== i));
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      // Client-side upload: the file streams straight to Blob (not through the
      // serverless function), so videos/large images aren't capped at 4.5 MB.
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        contentType: file.type,
      });
      onChange([...images, blob.url]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `No se pudo subir el ${noun}. Configura Vercel Blob, o pega una URL.`,
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      {images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((src, i) => (
            <li
              key={`${src}-${i}`}
              className="group relative overflow-hidden rounded-xl ring-1 ring-white/10"
            >
              {isVideoSrc(src) ? (
                <video
                  src={`${src}#t=0.1`}
                  preload="metadata"
                  playsInline
                  controls
                  className="aspect-[4/3] w-full bg-plum-950 object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={`Elemento ${i + 1}`}
                  className="aspect-[4/3] w-full bg-plum-950 object-cover"
                />
              )}
              {i === 0 && coverLabel && (
                <span className="ty-overline absolute top-2 left-2 rounded-full bg-plum-950/80 px-2 py-1 text-[9px] text-gold-300">
                  {coverLabel}
                </span>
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
                    disabled={i === images.length - 1}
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
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-plum-300">
          Aún no hay {allowVideos ? "contenido" : "fotos"}.
        </p>
      )}

      {/* Add controls */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileRef}
          type="file"
          accept={allowVideos ? "image/*,video/mp4" : "image/*"}
          onChange={onFile}
          className="hidden"
          id="media-upload-input"
        />
        <label
          htmlFor="media-upload-input"
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-300/40 px-5 py-2.5 font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-gold-300 uppercase transition-colors hover:bg-gold-500/10 aria-disabled:opacity-50"
          aria-disabled={uploading}
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Subiendo…" : `Subir ${noun}`}
        </label>

        <div className="flex flex-1 items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={`…o pega una URL ${allowVideos ? "(imagen o .mp4)" : "de imagen"}`}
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
