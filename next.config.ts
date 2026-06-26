import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No remotePatterns on purpose: a wildcard host would turn the public
  // /_next/image optimizer into an open proxy / SSRF vector. Remote yacht
  // photos (Vercel Blob or admin-pasted URLs) are rendered `unoptimized`
  // in PhotoCarousel, so the server never fetches arbitrary hosts — the
  // browser loads them directly. Only local /public images are optimized.
};

export default nextConfig;
