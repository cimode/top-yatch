"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Eye,
  Plus,
  Send,
  SendHorizonal,
  Trash2,
} from "lucide-react";
import type { Yacht } from "@/data/catalog";
import { COUNTRIES, DEFAULT_COUNTRY_ISO, countryByIso } from "@/lib/countries";

/* Editable line row: amounts stay strings while typing. */
interface LineDraft {
  label: string;
  amount: string;
}

const CUSTOM_YACHT = "__custom__";

const DEFAULT_NOTES =
  "Thank you for choosing Top Yacht Rentals LLC. We look forward to " +
  "providing you with an unforgettable experience on board.";

const money = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const sumLines = (lines: LineDraft[]): number =>
  lines.reduce((s, l) => {
    const n = Number(l.amount);
    return Number.isFinite(n) && l.amount.trim() !== "" ? s + n : s;
  }, 0);

export default function InvoicesApp({ yachts }: { yachts: Yacht[] }) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO);
  const [phoneNational, setPhoneNational] = useState("");
  const [yachtSlug, setYachtSlug] = useState(
    yachts.length > 0 ? yachts[0].slug : CUSTOM_YACHT,
  );
  const [customYacht, setCustomYacht] = useState("");
  const [rentalDate, setRentalDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("14:00");
  const [charges, setCharges] = useState<LineDraft[]>([
    { label: "Price (Yacht Rental)", amount: "" },
  ]);
  const [payments, setPayments] = useState<LineDraft[]>([
    { label: "Deposit", amount: "" },
  ]);
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [testEmail, setTestEmail] = useState("");

  const [busy, setBusy] = useState<null | "preview" | "test" | "send">(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const selected = yachts.find((y) => y.slug === yachtSlug);
  const yachtName = selected
    ? `${selected.name} ${selected.lengthFt}ft`
    : customYacht;
  const yachtImage = selected?.images[0] ?? "";

  const subtotal = useMemo(() => sumLines(charges), [charges]);
  const paid = useMemo(() => sumLines(payments), [payments]);
  const balance = subtotal - paid;

  const customerPhone = phoneNational.trim()
    ? `${countryByIso(countryIso).dial} ${phoneNational.trim()}`
    : "";

  const payload = () => ({
    customerName,
    customerEmail,
    customerPhone,
    yachtName,
    yachtImage,
    rentalDate,
    startTime,
    endTime,
    charges,
    payments,
    notes,
  });

  async function post(action: "preview" | "test" | "send") {
    setBusy(action);
    setErrors(null);
    try {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, invoice: payload(), testEmail }),
      });

      if (action === "preview" && res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank", "noopener");
        // Give the new tab time to grab the blob before revoking.
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 422) {
        setErrors(data.errors ?? ["Datos inválidos."]);
        return;
      }
      if (!res.ok || !data.ok) {
        setErrors([data.error ?? "No se pudo completar la operación."]);
        return;
      }
      setToast(
        data.test
          ? `Prueba enviada a ${data.sentTo} (${data.number})`
          : `Factura ${data.number} enviada a ${data.sentTo}`,
      );
    } catch {
      setErrors(["Error de red. Inténtalo de nuevo."]);
    } finally {
      setBusy(null);
    }
  }

  function confirmSend() {
    if (
      confirm(
        `¿Enviar la factura a ${customerEmail || "(sin email)"}?\n\n` +
          `Yate: ${yachtName || "—"}\nBalance due: ${money(balance)}\n\n` +
          "El envío no se puede deshacer.",
      )
    ) {
      void post("send");
    }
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
            <h1 className="font-display text-xl text-ivory-50">Facturas</h1>
          </div>
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.1em] text-plum-100 uppercase hover:border-gold-400/60 hover:text-gold-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al admin
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* ---- Form ---- */}
          <div className="space-y-8 rounded-[24px] bg-plum-900/50 p-6 ring-1 ring-white/10 sm:p-8">
            {errors && (
              <ul className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
                {errors.map((e) => (
                  <li key={e}>• {e}</li>
                ))}
              </ul>
            )}

            {/* Cliente */}
            <section>
              <h2 className="mb-4 font-display text-lg text-gold-300">
                Cliente
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nombre" required>
                  <input
                    className={inputCls}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Alexandra Paz"
                  />
                </Field>
                <Field label="Email" required>
                  <input
                    className={inputCls}
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="cliente@email.com"
                  />
                </Field>
                <Field label="Teléfono">
                  {/* Same layout as the booking modal: fixed column for the
                      flag + dial code, the number takes the rest. */}
                  <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2">
                    <select
                      aria-label="Indicativo del país"
                      title={countryByIso(countryIso).name}
                      value={countryIso}
                      onChange={(e) => setCountryIso(e.target.value)}
                      className={`${inputCls} min-w-0 cursor-pointer overflow-hidden px-2 [color-scheme:dark]`}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.iso} value={c.iso} title={c.name}>
                          {c.flag} {c.dial}
                        </option>
                      ))}
                    </select>
                    <input
                      className={`${inputCls} min-w-0`}
                      type="tel"
                      inputMode="tel"
                      value={phoneNational}
                      onChange={(e) => setPhoneNational(e.target.value)}
                      placeholder="786 512 0997"
                    />
                  </div>
                </Field>
              </div>
            </section>

            {/* Charter */}
            <section>
              <h2 className="mb-4 font-display text-lg text-gold-300">
                Charter
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Yate" required>
                  <select
                    className={inputCls}
                    value={yachtSlug}
                    onChange={(e) => setYachtSlug(e.target.value)}
                  >
                    {yachts.map((y) => (
                      <option key={y.slug} value={y.slug}>
                        {y.name} {y.lengthFt}ft
                      </option>
                    ))}
                    <option value={CUSTOM_YACHT}>Otro (escribir)…</option>
                  </select>
                </Field>
                {yachtSlug === CUSTOM_YACHT && (
                  <Field label="Nombre del yate" required>
                    <input
                      className={inputCls}
                      value={customYacht}
                      onChange={(e) => setCustomYacht(e.target.value)}
                      placeholder="Azimut 55ft"
                    />
                  </Field>
                )}
                <Field label="Fecha del rental" required>
                  <input
                    className={inputCls}
                    type="date"
                    value={rentalDate}
                    onChange={(e) => setRentalDate(e.target.value)}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Inicio" required>
                    <input
                      className={inputCls}
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </Field>
                  <Field label="Fin" required>
                    <input
                      className={inputCls}
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </section>

            {/* Cargos y pagos */}
            <LinesEditor
              title="Cargos"
              hint="Lo que se cobra: rental, dock fees, extras…"
              lines={charges}
              onChange={setCharges}
              addLabel="Agregar cargo"
              placeholder="Dock fees"
            />
            <LinesEditor
              title="Pagos recibidos"
              hint="Lo ya abonado (depósito…). Se resta del total."
              lines={payments}
              onChange={setPayments}
              addLabel="Agregar pago"
              placeholder="Deposit"
            />

            {/* Notas */}
            <section>
              <Field label="Notas (aparecen en la factura)">
                <textarea
                  className={`${inputCls} min-h-[80px] resize-y`}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
            </section>
          </div>

          {/* ---- Summary + actions ---- */}
          <aside className="h-fit space-y-6 rounded-[24px] bg-plum-900/50 p-6 ring-1 ring-white/10 lg:sticky lg:top-24">
            <div>
              <h2 className="mb-3 font-display text-lg text-gold-300">
                Resumen
              </h2>
              <dl className="space-y-1.5 text-sm">
                <SummaryRow label="Cargos" value={money(subtotal)} />
                <SummaryRow label="Pagos" value={`− ${money(paid)}`} muted />
                <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-2.5">
                  <dt className="ty-overline text-[10px] text-gold-300">
                    Balance due
                  </dt>
                  <dd
                    className={`font-display text-2xl ${balance < 0 ? "text-red-300" : "text-ivory-50"}`}
                  >
                    {money(balance)}
                  </dd>
                </div>
              </dl>
              {balance < 0 && (
                <p className="mt-2 text-xs text-red-300">
                  Los pagos superan los cargos.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <button
                onClick={() => void post("preview")}
                disabled={busy !== null}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs tracking-[0.14em] text-ivory-50 uppercase hover:border-gold-400/60 hover:text-gold-300 disabled:opacity-50"
              >
                <Eye className="h-4 w-4" />
                {busy === "preview" ? "Generando…" : "Vista previa PDF"}
              </button>

              <div className="rounded-2xl border border-white/10 p-3">
                <Field label="Enviar prueba a">
                  <input
                    className={inputCls}
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="tu@correo.com"
                  />
                </Field>
                <button
                  onClick={() => void post("test")}
                  disabled={busy !== null || !testEmail}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs tracking-[0.14em] text-plum-100 uppercase hover:border-gold-400/60 hover:text-gold-300 disabled:opacity-50"
                >
                  <SendHorizonal className="h-4 w-4" />
                  {busy === "test" ? "Enviando…" : "Enviar prueba"}
                </button>
              </div>

              <button
                onClick={confirmSend}
                disabled={busy !== null}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-5 py-3 font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-plum-900 uppercase transition-colors hover:bg-gold-400 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {busy === "send" ? "Enviando…" : "Enviar al cliente"}
              </button>
              <p className="text-center text-[11px] leading-relaxed text-plum-300">
                El correo sale con el PDF adjunto y copia oculta al buzón
                configurado en INVOICE_BCC_EMAIL.
              </p>
            </div>
          </aside>
        </div>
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

/* ---- Line items editor ------------------------------------------------ */

function LinesEditor({
  title,
  hint,
  lines,
  onChange,
  addLabel,
  placeholder,
}: {
  title: string;
  hint: string;
  lines: LineDraft[];
  onChange: (lines: LineDraft[]) => void;
  addLabel: string;
  placeholder: string;
}) {
  const update = (i: number, patch: Partial<LineDraft>) =>
    onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <section>
      <div className="mb-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg text-gold-300">{title}</h2>
      </div>
      <p className="mb-3 text-xs text-plum-300">{hint}</p>
      <div className="space-y-2">
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={`${lineInputCls} min-w-0 flex-1`}
              value={line.label}
              onChange={(e) => update(i, { label: e.target.value })}
              placeholder={placeholder}
            />
            <input
              className={`${lineInputCls} w-32 shrink-0 text-right`}
              type="number"
              min="0"
              step="0.01"
              value={line.amount}
              onChange={(e) => update(i, { amount: e.target.value })}
              placeholder="0.00"
            />
            <button
              onClick={() => onChange(lines.filter((_, j) => j !== i))}
              aria-label={`Quitar línea ${line.label || i + 1}`}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-plum-200 hover:border-red-400/60 hover:text-red-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => onChange([...lines, { label: "", amount: "" }])}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[0.08em] text-plum-100 uppercase hover:border-gold-400/60 hover:text-gold-300"
      >
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </button>
    </section>
  );
}

/* ---- Small shared bits (mirrors YachtEditor styles) ------------------- */

const inputCls =
  "w-full rounded-xl border border-white/15 bg-plum-950/60 px-4 py-2.5 text-ivory-50 outline-none focus:border-gold-400/60";

/* Width-free variant for the charge/payment rows: their widths come from
   flex-1 / w-32, which the w-full in inputCls would fight against. */
const lineInputCls =
  "rounded-xl border border-white/15 bg-plum-950/60 px-4 py-2.5 text-ivory-50 outline-none focus:border-gold-400/60";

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

function SummaryRow({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-plum-200">{label}</dt>
      <dd className={muted ? "text-plum-300" : "text-ivory-50"}>{value}</dd>
    </div>
  );
}
