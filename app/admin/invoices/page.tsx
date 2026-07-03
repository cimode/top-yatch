import type { Metadata } from "next";
import type { Yacht } from "@/data/catalog";
import { isAdminConfigured, isAuthed } from "@/lib/admin-auth";
import { fetchBrevoYachtsFresh } from "@/lib/brevo";
import LoginForm from "@/components/admin/LoginForm";
import InvoicesApp from "@/components/admin/InvoicesApp";

export const metadata: Metadata = {
  title: "Facturas — Top Yacht Rentals",
  robots: { index: false, follow: false },
};

// Always render per-request: auth state + live Brevo data, never cached.
export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  if (!isAdminConfigured()) {
    return (
      <main className="grid min-h-screen place-items-center bg-plum-950 px-6 text-center">
        <div className="max-w-md">
          <p className="ty-overline mb-3 text-gold-300">Top Yacht Rentals</p>
          <h1 className="font-display text-3xl text-ivory-50">
            Admin no configurado
          </h1>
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

  // The yacht selector is a convenience — the form still works (with a
  // manually typed yacht) if Brevo is down, so failures degrade to [].
  let yachts: Yacht[] = [];
  try {
    yachts = await fetchBrevoYachtsFresh();
  } catch {
    yachts = [];
  }

  return <InvoicesApp yachts={yachts} />;
}
