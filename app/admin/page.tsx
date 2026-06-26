import type { Metadata } from "next";
import type { ClientMedia, Yacht } from "@/data/catalog";
import { TOP_CLIENT_MEDIA } from "@/data/catalog";
import { isAdminConfigured, isAuthed } from "@/lib/admin-auth";
import { fetchBrevoYachtsFresh, fetchTopClientMediaFresh } from "@/lib/brevo";
import LoginForm from "@/components/admin/LoginForm";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "Admin — Top Yacht Rentals",
  robots: { index: false, follow: false },
};

// Always render per-request: auth state + live Brevo data, never cached.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isAdminConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-plum-950 px-6 text-center">
        <div className="max-w-md">
          <p className="ty-overline mb-3 text-gold-300">Top Yacht Rentals</p>
          <h1 className="font-display text-3xl text-ivory-50">Admin no configurado</h1>
          <p className="mt-3 text-sm text-plum-200">
            Define <code className="text-gold-300">ADMIN_PASSWORD</code> en tu
            archivo <code className="text-gold-300">.env</code> y recarga.
          </p>
        </div>
      </main>
    );
  }

  if (!(await isAuthed())) {
    return <LoginForm />;
  }

  let yachts: Yacht[];
  let clients: ClientMedia[] = TOP_CLIENT_MEDIA;
  let loadError: string | null = null;
  try {
    const [y, c] = await Promise.all([
      fetchBrevoYachtsFresh(),
      fetchTopClientMediaFresh(),
    ]);
    yachts = y;
    // Seed the editor with the current default when none saved yet.
    clients = c.length > 0 ? c : TOP_CLIENT_MEDIA;
  } catch (err) {
    yachts = [];
    loadError = err instanceof Error ? err.message : String(err);
  }

  return (
    <AdminApp
      initialYachts={yachts}
      initialClients={clients}
      loadError={loadError}
    />
  );
}
