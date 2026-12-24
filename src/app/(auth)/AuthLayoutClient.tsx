"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import type { SiteStats } from "@/components/general/WhatWeDo";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const panelVariants: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

const formVariants: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

const QUOTES = [
  {
    text: "Your next home is one search away.",
    sub: "Verified listings across Kenya.",
  },
  {
    text: "Property made simple.",
    sub: "Buy, rent, lease — all in one place.",
  },
  {
    text: "Trusted by thousands.",
    sub: "Verified agents. Real properties.",
  },
];

/** 1240 -> "1.2k", 45 -> "45" */
function formatStat(value: number | undefined): string {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "0";
  }
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  })
    .format(value)
    .toLowerCase();
}

interface AuthLayoutClientProps {
  children: React.ReactNode;
  stats?: SiteStats;
  quoteIndex?: number;
}

function BrandLogo({ size = "lg" }: { size?: "sm" | "lg" }) {
  const [logoFailed, setLogoFailed] = useState(false);

  if (logoFailed) {
    return (
      <span className="inline-flex h-11 w-28 items-center justify-center rounded-lg bg-gold font-serif text-base font-semibold text-ink">
        WaziRent
      </span>
    );
  }

  return (
    <Image
      src="/wazi_darklogo.jpeg"
      alt="WaziRent"
      width={size === "lg" ? 168 : 136}
      height={size === "lg" ? 48 : 38}
      priority
      className={
        size === "lg"
          ? "h-12 w-auto rounded-lg object-contain"
          : "h-9 w-auto rounded-md object-contain"
      }
      onError={() => setLogoFailed(true)}
    />
  );
}

export default function AuthLayoutClient({
  children,
  stats,
  quoteIndex = 0,
}: AuthLayoutClientProps) {
  const quote = QUOTES[Math.abs(quoteIndex) % QUOTES.length];

  const listingsCount = formatStat(
    stats?.activeListings ?? stats?.totalListings,
  );
  const agentsCount = formatStat(stats?.agents);
  const citiesCount = formatStat(stats?.citiesCount);

  return (
    <div className="min-h-screen w-full bg-paper p-3 sm:p-4 lg:p-5">
      {/* ── Rounded frame all around holding the shared bg + both columns ── */}
      <div className="relative grid min-h-[calc(100vh-2rem)] w-full grid-cols-1 overflow-hidden rounded-3xl text-ink shadow-lift lg:min-h-[calc(100vh-2.5rem)] lg:grid-cols-2">
        {/* Single full-span background image behind BOTH left and right */}
        <Image
          src="/larkwell-dusk.webp"
          alt="WaziRent modern residential property"
          fill
          priority
          sizes="100vw"
          className="pointer-events-none z-0 object-cover"
        />

        {/* Seamless horizontal fade from photo (left) to soft paper wash (right) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(15,15,15,0.22) 0%, rgba(15,15,15,0.08) 32%, rgba(247,245,240,0.0) 42%, rgba(247,245,240,0.36) 52%, rgba(247,245,240,0.8) 64%, rgba(247,245,240,0.93) 82%, rgba(247,245,240,0.97) 100%)",
          }}
        />

        {/* Full-span bottom-left-to-right scrim (no column-edge cutoff) */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
          style={{
            background:
              "linear-gradient(12deg, rgba(15,15,15,0.82) 0%, rgba(15,15,15,0.45) 26%, rgba(15,15,15,0.0) 56%)",
          }}
        />

        {/* Soft mobile wash */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(247,245,240,0.78) 0%, rgba(247,245,240,0.94) 100%)",
          }}
        />

        {/* Left */}
        <motion.div
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          className="relative z-[2] hidden flex-col justify-between p-10 lg:flex xl:p-14"
        >
          {/* Top Logo (flat, no border) */}
          <Link href="/" className="w-fit no-underline">
            <BrandLogo size="lg" />
          </Link>

          {/* Bottom quote + dynamic stats (flat, no borders) */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.6, ease: EASE_OUT }}
              className="max-w-md"
            >
              <p className="mb-2.5 font-serif text-3xl font-light italic leading-[1.18] text-white xl:text-4xl">
                &ldquo;{quote.text}&rdquo;
              </p>
              <p className="font-sans text-sm font-light tracking-[0.02em] text-white/85">
                {quote.sub}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.5 }}
              className="flex items-end gap-10"
            >
              {[
                { value: listingsCount, label: "Listings" },
                { value: agentsCount, label: "Agents" },
                { value: citiesCount, label: "Cities" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div className="mb-1 font-serif text-2xl font-medium leading-none text-gold-light xl:text-3xl">
                    {value}
                  </div>
                  <div className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
                    {label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Right */}
        <motion.div
          variants={formVariants}
          initial="hidden"
          animate="visible"
          className="relative z-[2] flex flex-col items-center justify-center px-6 py-12 sm:px-10 md:px-16 lg:px-20"
        >
          {/* Radial overlay behind inputs */}
          <div
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.68) 0%, rgba(247,245,240,0.0) 68%)",
            }}
          />

          {/* Mobile logo */}
          <Link
            href="/"
            className="relative z-[1] mb-10 flex items-center no-underline lg:hidden"
          >
            <BrandLogo size="sm" />
          </Link>

          <div className="relative z-[1] w-full max-w-[420px]">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
