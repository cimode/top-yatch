import { NextRequest, NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin-auth";
import { normalizeInvoice, type InvoiceInput } from "@/lib/invoice";
import {
  renderInvoiceEmailHtml,
  renderInvoicePdfHtml,
} from "@/lib/invoice-template";
import { htmlToPdf } from "@/lib/pdf";
import { markDealReserved, sendInvoiceEmail } from "@/lib/brevo";

/** Chromium cold start + PDF render + Brevo call can exceed the default. */
export const maxDuration = 60;

const unauthorized = () =>
  NextResponse.json({ ok: false, error: "No autorizado." }, { status: 401 });

const serverError = (err: unknown) =>
  NextResponse.json(
    { ok: false, error: err instanceof Error ? err.message : String(err) },
    { status: 500 },
  );

interface InvoiceRequest {
  /** preview: return the PDF; test: email it to testEmail; send: email the client. */
  action?: "preview" | "test" | "send";
  invoice?: InvoiceInput;
  testEmail?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();

  let body: InvoiceRequest;
  try {
    body = (await req.json()) as InvoiceRequest;
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400 },
    );
  }

  const action = body.action ?? "preview";
  const result = normalizeInvoice(body.invoice ?? {});
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, errors: result.errors },
      { status: 422 },
    );
  }
  const invoice = result.invoice;

  const testEmail = (body.testEmail ?? "").trim().toLowerCase();
  if (action === "test" && !EMAIL_RE.test(testEmail)) {
    return NextResponse.json(
      { ok: false, errors: ["Indica un email válido para la prueba."] },
      { status: 422 },
    );
  }

  try {
    const pdf = await htmlToPdf(renderInvoicePdfHtml(invoice));
    const pdfName = `Invoice ${invoice.number} — Top Yacht Rentals.pdf`;

    if (action === "preview") {
      return new NextResponse(new Uint8Array(pdf), {
        headers: {
          "content-type": "application/pdf",
          "content-disposition": `inline; filename="${encodeURIComponent(pdfName)}"`,
          "cache-control": "no-store",
        },
      });
    }

    const html = renderInvoiceEmailHtml(invoice);
    const subject = `Invoice ${invoice.number} — Top Yacht Rentals`;

    if (action === "test") {
      await sendInvoiceEmail({
        toEmail: testEmail,
        toName: "Prueba interna",
        subject: `[PRUEBA] ${subject}`,
        html,
        pdfBase64: pdf.toString("base64"),
        pdfName,
      });
      return NextResponse.json({
        ok: true,
        number: invoice.number,
        sentTo: testEmail,
        test: true,
      });
    }

    await sendInvoiceEmail({
      toEmail: invoice.customer.email,
      toName: invoice.customer.name,
      subject,
      html,
      pdfBase64: pdf.toString("base64"),
      pdfName,
      // Archive copy: without a database, the BCC inbox is the record of
      // every invoice issued.
      bcc: process.env.INVOICE_BCC_EMAIL || undefined,
    });

    // Invoice sent → move the customer's deal to "Reserved" in the CRM
    // pipeline. Best-effort: a CRM failure must not report the (already
    // sent) invoice as failed.
    const dealReserved = await markDealReserved({
      email: invoice.customer.email,
      name: invoice.customer.name,
      yachtName: invoice.yachtName,
      amount: invoice.subtotal,
    });

    return NextResponse.json({
      ok: true,
      number: invoice.number,
      sentTo: invoice.customer.email,
      test: false,
      dealReserved,
    });
  } catch (err) {
    return serverError(err);
  }
}
