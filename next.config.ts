import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  // ─── Image optimization ──────────────────────────────────────────────────
  images: {
    remotePatterns: [
      // Unsplash
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Cloudinary — replace "your-cloud-name" with your actual cloud name
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dfmvz8if7/**",
      },
      // Google user profile photos (useful for OAuth avatars)
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
    // Modern formats — browser picks the smallest it supports
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes:  [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // ─── Compression ─────────────────────────────────────────────────────────
  // Gzip compress all responses (HTML, JSON, JS, CSS)
  compress: true,

  // ─── Strict mode ─────────────────────────────────────────────────────────
  // Catches accessibility + React lifecycle issues in development
  reactStrictMode: true,

  // ─── Security & SEO headers ───────────────────────────────────────────────
  async headers() {
    return [
      {
        // Apply to every route
        source: "/(.*)",
        headers: [
          // Prevent clickjacking
          { key: "X-Frame-Options",           value: "SAMEORIGIN" },
          // Block MIME sniffing
          { key: "X-Content-Type-Options",    value: "nosniff" },
          // Only send referrer on same origin
          { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
          // Force HTTPS for 1 year, include subdomains
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Basic XSS protection for older browsers
          { key: "X-XSS-Protection",          value: "1; mode=block" },
          // Limit browser feature access
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
          },
        ],
      },
      {
        // Aggressive caching for static assets (_next/static)
        source: "/_next/static/(.*)",
        headers: [
          {
            key:   "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Cache public folder assets (images, fonts, icons) for 30 days
        source: "/images/(.*)",
        headers: [
          {
            key:   "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },

  // ─── Redirects ────────────────────────────────────────────────────────────
  async redirects() {
    return [
      // Redirect /listings → /properties (common alias)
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
      // Logs cache hits/misses for fetch() calls during dev — helps you
      // spot accidental uncached data fetches
      fullUrl: process.env.NODE_ENV === "development",
    },
  },

  }



export default nextConfig;