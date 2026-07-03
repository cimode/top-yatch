import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No remotePatterns on purpose: a wildcard host would turn the public
  // /_next/image optimizer into an open proxy / SSRF vector. Remote yacht
  // photos (Vercel Blob or admin-pasted URLs) are rendered `unoptimized`
  // in PhotoCarousel, so the server never fetches arbitrary hosts — the
  // browser loads them directly. Only local /public images are optimized.

  // Invoice PDFs render in headless Chromium; these packages ship native
  // binaries and must stay out of the server bundle.
  serverExternalPackages: ["puppeteer-core", "@sparticuz/chromium"],
  outputFileTracingIncludes: {
    // The invoice route needs files the tracer can't see statically: the
    // brand woff2 fonts (read via fs) and @sparticuz/chromium's brotli'd
    // binaries (resolved at runtime). Both key forms are kept because the
    // app-router page name this glob is matched against includes /route.
    "/api/admin/invoices": [
      "./app/fonts/*.woff2",
      "./node_modules/@sparticuz/chromium/bin/**",
    ],
    "/api/admin/invoices/**": [
      "./app/fonts/*.woff2",
      "./node_modules/@sparticuz/chromium/bin/**",
    ],
  },
};

export default nextConfig;
