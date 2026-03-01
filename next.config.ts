import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  // ─── Package import optimisation ─────────────────────────────────────────
  // Fixes Turbopack "module factory is not available" HMR crash.
  // Rewrites barrel imports (e.g. lucide-react) into individual deep imports
  // automatically — no code changes needed anywhere else.
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },

  // ─── Image optimization ──────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dfmvz8if7/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes:  [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // ─── Compression ─────────────────────────────────────────────────────────
  compress: true,

  // ─── Strict mode ─────────────────────────────────────────────────────────
  reactStrictMode: true,

  // ─── Security & SEO headers ───────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",           value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options",    value: "nosniff" },
          { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-XSS-Protection",          value: "1; mode=block" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
          },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
        ],
      },
    ];
  },

  // ─── Redirects ────────────────────────────────────────────────────────────
  async redirects() {
    return [
      {
        source:      "/listings",
        destination: "/properties",
        permanent:   true,
      },
      {
        source:      "/listings/:path*",
        destination: "/properties/:path*",
        permanent:   true,
      },
    ];
  },

  // ─── Logging ─────────────────────────────────────────────────────────────
  logging: {
    fetches: {
      fullUrl: process.env.NODE_ENV === "development",
    },
  },

};

export default nextConfig;

