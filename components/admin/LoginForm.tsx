"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error ?? "No se pudo iniciar sesión.");
        setBusy(false);
        return;
      }
      // Cookie is set; re-render the server component to reveal the panel.
      router.refresh();
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-plum-950 px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-[24px] bg-plum-900/70 p-8 ring-1 ring-white/10 shadow-[var(--shadow-dark-md)]"
      >
        <p className="ty-overline mb-2 text-gold-300">Top Yacht Rentals</p>
        <h1 className="font-display text-3xl font-medium text-ivory-50">
          Panel de administración
        </h1>
        <p className="mt-2 text-sm text-plum-200">
          Introduce la contraseña para gestionar la flota.
        </p>

        <label className="ty-overline mt-7 mb-2 block text-[10px] text-plum-200">
          Contraseña
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          autoComplete="current-password"
          className="w-full rounded-xl border border-white/15 bg-plum-950/60 px-4 py-3 text-ivory-50 outline-none focus:border-gold-400/60"
        />

        {error && (
          <p className="mt-3 text-sm text-red-300" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !password}
          className="mt-6 w-full cursor-pointer rounded-full bg-gold-500 px-6 py-3 font-sans text-sm font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors duration-200 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
