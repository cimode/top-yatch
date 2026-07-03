/* ============================================================
   TOP YACHT RENTALS — HTML → PDF (headless Chromium)
   ------------------------------------------------------------
   One entry point: htmlToPdf(html). The Chromium binary comes
   from, in order:
     1. CHROME_EXECUTABLE_PATH (explicit override)
     2. a locally installed browser (macOS dev)
     3. @sparticuz/chromium (Linux serverless — Vercel)
   ============================================================ */

import { existsSync } from "node:fs";

const LOCAL_BROWSERS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
];

async function resolveBrowser(): Promise<{
  executablePath: string;
  args: string[];
}> {
  const override = process.env.CHROME_EXECUTABLE_PATH;
  if (override) return { executablePath: override, args: [] };

  if (process.platform === "linux") {
    const chromium = (await import("@sparticuz/chromium")).default;
    return { executablePath: await chromium.executablePath(), args: chromium.args };
  }

  const local = LOCAL_BROWSERS.find((p) => existsSync(p));
  if (local) return { executablePath: local, args: [] };

  throw new Error(
    "No se encontró un navegador para generar el PDF. Instala Google Chrome " +
      "o define CHROME_EXECUTABLE_PATH en .env.",
  );
}

/** Render a self-contained HTML document to a US-Letter PDF buffer. */
export async function htmlToPdf(html: string): Promise<Buffer> {
  const puppeteer = await import("puppeteer-core");
  const { executablePath, args } = await resolveBrowser();

  const browser = await puppeteer.launch({
    executablePath,
    args,
    headless: true,
    defaultViewport: { width: 816, height: 1056 },
  });
  try {
    const page = await browser.newPage();
    // Ask image servers for JPEG, not webp: PDF embeds JPEG bytes as-is,
    // while webp gets re-encoded into a huge uncompressed bitmap.
    await page.setExtraHTTPHeaders({
      accept: "image/jpeg,image/png;q=0.9,*/*;q=0.8",
    });
    await page.setContent(html, { waitUntil: "load", timeout: 15000 });
    try {
      // Wait for the (remote) yacht photo. If a slow image hangs, the DOM
      // is already set — render what loaded instead of failing.
      await page.waitForNetworkIdle({ idleTime: 400, timeout: 10000 });
    } catch {
      // Timed out waiting for subresources; proceed with what we have.
    }
    const pdf = await page.pdf({
      format: "letter",
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
