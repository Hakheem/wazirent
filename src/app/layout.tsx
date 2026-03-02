import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner"

// ─── Fonts ────────────────────────────────────────────────────────────────────

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
  preload: true,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

// ─── SEO Metadata ─────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  metadataBase: new URL("https://wazirent.com"),

  title: {
    default: "WaziRent | Find Property for Rent, Sale & Lease in East Africa",
    template: "%s | WaziRent",
  },

  description:
    "Browse thousands of verified properties for sale, rent, and lease across Kenya and East Africa. Connect directly with trusted agents and property owners on WaziRent.",

  keywords: [
    "Kenya real estate",
    "houses for sale Nairobi",
    "apartments for rent Kenya",
    "property listings East Africa",
    "land for sale Kenya",
    "real estate agents Nairobi",
    "WaziRent",
  ],

  authors: [{ name: "WaziRent", url: "https://wazirent.com" }],
  creator: "WaziRent",
  publisher: "WaziRent",

  // Open Graph — controls WhatsApp, Facebook, LinkedIn link previews
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "https://wazirent.com",
    siteName: "WaziRent",
    title: "WaziRent — East Africa's Premium Property Marketplace",
    description:
      "Find your perfect property in Kenya. Houses, apartments, land, and commercial spaces for sale, rent, and lease.",
    images: [
      {
        url: "/og-image.png", // Add a 1200×630px image to /public
        width: 1200,
        height: 630,
        alt: "WaziRent — East Africa's Premium Property Marketplace",
      },
    ],
  },

  // Twitter / X card
  twitter: {
    card: "summary_large_image",
    site: "@wazirent",
    creator: "@wazirent",
    title: "WaziRent — Find Property in Kenya",
    description:
      "Browse verified properties for sale, rent, and lease across Kenya and East Africa.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  alternates: {
    canonical: "https://wazirent.com",
  },

  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },

  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
         <Toaster />
      </body>
    </html>
  );
}
