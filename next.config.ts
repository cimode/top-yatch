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
    // The invoice template embeds the brand woff2 fonts read from disk.
    "/api/admin/invoices": ["./app/fonts/*.woff2"],
  },
};

export default nextConfig;
