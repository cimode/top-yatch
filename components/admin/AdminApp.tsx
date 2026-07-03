"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Images,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { ClientMedia, Yacht } from "@/data/catalog";
import { formatPrice } from "@/data/catalog";
import type { YachtInput } from "@/lib/yacht-form";
import YachtEditor from "./YachtEditor";
import ClientsEditor from "./ClientsEditor";

type View =
  | { mode: "list" }
  | { mode: "new" }
  | { mode: "edit"; yacht: Yacht }
  | { mode: "clients" };

export default function AdminApp({
  initialYachts,
  initialClients,
  loadError,
}: {
  initialYachts: Yacht[];
  initialClients: ClientMedia[];
  loadError: string | null;
}) {
  const router = useRouter();
  const [yachts, setYachts] = useState<Yacht[]>(initialYachts);
  const [clients, setClients] = useState<ClientMedia[]>(initialClients);
  const [view, setView] = useState<View>({ mode: "list" });
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<string[] | null>(null);
  const [clientsError, setClientsError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  async function save(draft: YachtInput) {
    setSaving(true);
    setFormErrors(null);
    try {
      const res = await fetch("/api/admin/yachts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) {
        setFormErrors(data.errors ?? ["Datos inválidos."]);
        return;
      }
      if (!res.ok || !data.ok) {
        setFormErrors([data.error ?? "No se pudo guardar."]);
        return;
      }
      const saved: Yacht = data.yacht;
      setYachts((prev) => {
        const exists = prev.some((y) => y.slug === saved.slug);
        const next = exists
          ? prev.map((y) => (y.slug === saved.slug ? saved : y))
          : [...prev, saved];
        return [...next].sort((a, b) => a.price4h - b.price4h);
      });
      setView({ mode: "list" });
      setToast(`Guardado: ${saved.name} ${saved.lengthFt}ft`);
    } catch {
      setFormErrors(["Error de red. Inténtalo de nuevo."]);
    } finally {
      setSaving(false);
    }
  }

  async function remove(y: Yacht) {
    if (
      !confirm(
        `¿Eliminar "${y.name} ${y.lengthFt}ft"? Dejará de mostrarse en el sitio.`,
      )
    )
      return;
    try {
      const res = await fetch(
        `/api/admin/yachts?slug=${encodeURIComponent(y.slug)}`,
        { method: "DELETE" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setToast(data.error ?? "No se pudo eliminar.");
        return;
      }
      setYachts((prev) => prev.filter((x) => x.slug !== y.slug));
      setToast(`Eliminado: ${y.name}`);
    } catch {
      setToast("Error de red al eliminar.");
    }
  }

  async function saveClients(media: ClientMedia[]) {
    setSaving(true);
    setClientsError(null);
    try {
      const res = await fetch("/api/admin/clients", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ media }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setClientsError(data.error ?? "No se pudo guardar.");
        return;
      }
      setClients(data.media as ClientMedia[]);
      setView({ mode: "list" });
      setToast("Top Clients guardado");
    } catch {
      setClientsError("Error de red. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  function startEdit(yacht: Yacht) {
    setFormErrors(null);
    setView({ mode: "edit", yacht });
  }
  function startNew() {
    setFormErrors(null);
    setView({ mode: "new" });
  }
  function startClients() {
    setClientsError(null);
    setView({ mode: "clients" });
  }

  return (
    <main className="min-h-screen bg-plum-950 text-ivory-50">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-plum-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="ty-overline text-[10px] text-gold-300">
              Top Yacht Rentals
            </p>
            <h1 className="font-display text-xl text-ivory-50">
              Administración de la flota
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/admin/invoices"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.1em] text-plum-100 uppercase hover:border-gold-400/60 hover:text-gold-300"
            >
              <FileText className="h-3.5 w-3.5" /> Facturas
            </a>
            <button
              onClick={startClients}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.1em] text-plum-100 uppercase hover:border-gold-400/60 hover:text-gold-300"
            >
              <Images className="h-3.5 w-3.5" /> Top Clients
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.1em] text-plum-100 uppercase hover:border-white/35 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Ver sitio
            </a>
            <button
              onClick={logout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.1em] text-plum-100 uppercase hover:border-white/35"
            >
              <LogOut className="h-3.5 w-3.5" /> Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
        {loadError && view.mode === "list" && (
          <p className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
            No se pudo cargar desde Brevo: {loadError}
          </p>
        )}

        {view.mode === "list" ? (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ivory-50">
                Flota{" "}
                <span className="text-base text-plum-300">
                  · {yachts.length}
                </span>
              </h2>
              <button
                onClick={startNew}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-plum-900 uppercase transition-colors hover:bg-gold-400"
              >
                <Plus className="h-4 w-4" /> Nuevo yate
              </button>
            </div>

            <ul className="space-y-3">
              {yachts.map((y) => (
                <li
                  key={y.slug}
                  className="flex items-center gap-4 rounded-2xl bg-plum-900/60 p-3 ring-1 ring-white/10"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-plum-950 ring-1 ring-white/10">
                    {y.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={y.images[0]}
                        alt={y.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-[9px] text-plum-300">
                        sin foto
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg text-ivory-50">
                      {y.name}{" "}
                      <span className="text-sm text-gold-400">
                        {y.lengthFt} ft
                      </span>
                    </p>
                    <p className="truncate text-xs text-plum-300">
                      {formatPrice(y.price4h)} · {y.maxGuests} pers ·{" "}
                      {y.location ?? "Miami, FL"}
                      {y.images.length === 0 && (
                        <span className="ml-2 text-amber-300">
                          (oculto: sin fotos)
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() => startEdit(y)}
                      aria-label={`Editar ${y.name}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.08em] text-ivory-50 uppercase hover:border-gold-400/60 hover:text-gold-300"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </button>
                    <button
                      onClick={() => remove(y)}
                      aria-label={`Eliminar ${y.name}`}
                      className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/15 text-plum-200 hover:border-red-400/60 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
              {yachts.length === 0 && (
                <li className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-plum-300">
                  No hay yates todavía. Crea el primero con “Nuevo yate”.
                </li>
              )}
            </ul>
          </>
        ) : view.mode === "clients" ? (
          <div className="rounded-[24px] bg-plum-900/50 p-6 ring-1 ring-white/10 sm:p-8">
            <ClientsEditor
              initial={clients}
              onSave={saveClients}
              onCancel={() => setView({ mode: "list" })}
              saving={saving}
              error={clientsError}
            />
          </div>
        ) : (
          <div className="rounded-[24px] bg-plum-900/50 p-6 ring-1 ring-white/10 sm:p-8">
            <YachtEditor
              yacht={view.mode === "edit" ? view.yacht : null}
              onSave={save}
              onCancel={() => setView({ mode: "list" })}
              saving={saving}
              errors={formErrors}
            />
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full bg-gold-500 px-6 py-3 text-sm font-medium text-plum-900 shadow-[var(--shadow-dark-md)]"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
