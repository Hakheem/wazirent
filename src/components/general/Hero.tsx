"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import PropertyCard from "@/components/general/PropertyCard";
import type { ListingWithAgent } from "@/actions/listing";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TAB_INDICATOR_TRANSITION = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
};

const TABS = ["Buy", "Rent", "Lease", "Land"] as const;
type Tab = (typeof TABS)[number];

const TAB_TO_PARAM: Record<Tab, string> = {
  Buy: "FOR_SALE",
  Rent: "FOR_RENT",
  Lease: "FOR_LEASE",
  Land: "LAND",
};

const PROPERTY_TYPES = [
  "All Types",
  "Apartment",
  "House",
  "Land",
  "Commercial",
  "Villa",
  "Studio",
];

// Where the price pins sit over the photo. They are decorative positions, not map coordinates.
const PIN_POSITIONS = [
  { top: "15%", left: "58%" },
  { top: "27%", left: "73%" },
  { top: "11%", left: "43%" },
  { top: "37%", left: "90%" },
  { top: "12%", left: "93%" },
];

/** 12500000 -> "KES 12.5M", 45000 -> "KES 45K" */
function shortPrice(price: unknown): string {
  return `KES ${new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(Number(price))}`;
}

interface SiteStats {
  totalListings?: number;
  activeListings?: number;
  featuredListings?: number;
  agents?: number;
  citiesCount?: number;
}

interface HeroProps {
  stats?: SiteStats;
  /** The first item is shown in the card; all of them get a price pin. */
  listings?: ListingWithAgent[];
}

const divVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

function Hero({ stats: _stats, listings = [] }: HeroProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("Buy");
  const [query, setQuery] = useState("");
  const [propType, setPropType] = useState("All Types");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = listings.find((l) => l.id === selectedId) ?? listings[0];

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("type", TAB_TO_PARAM[activeTab]);
    if (query.trim()) params.set("q", query.trim());
    if (propType !== "All Types") {
      params.set("propertyType", propType.toUpperCase());
    }
    router.push(`/properties?${params.toString()}`);
  }

  return (
    <section className="w-full bg-paper p-3 sm:p-4 lg:p-5">
      <div className="relative flex min-h-[calc(100svh-1.5rem)] w-full overflow-hidden rounded-3xl sm:min-h-[calc(100svh-2rem)] md:min-h-0 md:py-24 lg:min-h-[calc(100svh-2.5rem)] lg:py-0">
        <Image
          src="/hero_bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(23,20,15,0.84) 0%, rgba(23,20,15,0.6) 38%, rgba(23,20,15,0) 65%), linear-gradient(to top, rgba(23,20,15,0.55) 0%, rgba(23,20,15,0) 40%)",
          }}
        />

        {/* Price pins: click one to show that property in the card */}
        {listings.length > 1 && (
          <div className="pointer-events-none absolute inset-0 z-10 hidden xl:block [@media(max-height:760px)]:hidden">
            {listings.slice(0, PIN_POSITIONS.length).map((l, i) => {
              const active = l.id === selected?.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedId(l.id)}
                  aria-pressed={active}
                  aria-label={`Show ${l.title}, ${shortPrice(l.price)}`}
                  style={PIN_POSITIONS[i]}
                  className={`pointer-events-auto absolute flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-sans text-sm font-semibold shadow-pop transition-colors duration-300 ${
                    active
                      ? "bg-brand text-white ring-2 ring-white"
                      : "bg-surface text-ink hover:bg-brand-soft"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${active ? "bg-white" : "bg-brand"}`}
                  />
                  {shortPrice(l.price)}
                </button>
              );
            })}
          </div>
        )}

        {/* Foreground. Centered vertically on mobile; leaves room for the floating navbar on desktop */}
        <div className="relative z-20 flex w-full flex-col justify-center gap-8 px-4 pb-8 pt-20 sm:px-8 md:justify-center md:py-0 lg:flex-row lg:items-stretch lg:justify-between lg:gap-6 lg:px-14 lg:pb-9 lg:pt-36 [@media(max-height:760px)]:lg:pt-32">
          {/* Left column: headline, search and stats */}
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-8 lg:justify-start">
            <motion.div
              variants={divVariants}
              initial={false}
              animate="visible"
              className="max-w-[780px]"
            >
              <motion.div
                variants={itemVariants}
                className="mb-4 flex items-center gap-3 md:mb-6"
              >
                <span className="h-px w-10 shrink-0 bg-gold" />
                <span className="font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-[#C9A84C] md:text-[11px]">
                  East Africa&apos;s Premium Property Marketplace
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="mb-5 font-serif text-[clamp(2.9rem,min(6.2vw,10.5vh),6.5rem)] font-light leading-[1] tracking-[-0.015em] text-white"
              >
                Find Your <br />
                <span className="text-[#C9A84C]">Perfect Place</span> <br />
                to Call Home
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="mb-6 max-w-[460px] font-sans text-[15px] leading-[1.65] text-white/90 sm:text-[17px]"
              >
                Browse verified properties for sale, rent, or lease across Kenya
                and East Africa. Connect directly with trusted agents and
                owners.
              </motion.p>
            </motion.div>

            {/* Search pulled up slightly */}
            <div className="-mt-4">
              <motion.form
                variants={itemVariants}
                initial={false}
                animate="visible"
                onSubmit={handleSearch}
                role="search"
                aria-label="Search properties"
                className="w-full max-w-[720px] overflow-hidden rounded-lg border border-line bg-surface shadow-pop focus-within:border-brand lg:max-w-[600px]"
              >
                {/* Tabs — content-sized, left aligned, sliding indicator */}
                <div
                  role="tablist"
                  aria-label="Property category"
                  className="relative flex border-b border-line px-1"
                >
                  <div className="relative inline-flex items-stretch">
                    {TABS.map((tab) => {
                      const active = activeTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab)}
                          className={`relative flex cursor-pointer items-center whitespace-nowrap px-3 py-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-300 sm:px-4 ${
                            active
                              ? "text-brand-ink"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          {tab}
                          {active && (
                            <motion.span
                              aria-hidden="true"
                              layoutId="search-tab-indicator"
                              transition={TAB_INDICATOR_TRANSITION}
                              style={{ top: "auto", bottom: 0 }}
                              className="pointer-events-none absolute inset-x-0 h-[3px] rounded-full bg-brand"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2 p-2 sm:flex-row sm:items-center">
                  <label htmlFor="hero-location" className="sr-only">
                    Search by location
                  </label>
                  <input
                    id="hero-location"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by city, area, or estate…"
                    autoComplete="off"
                    className="min-w-0 flex-1 border-none bg-transparent px-3 py-2.5 font-sans text-sm text-ink outline-none placeholder:text-ink-muted"
                  />

                  <div
                    className="hidden h-7 w-px shrink-0 bg-line sm:block"
                    aria-hidden="true"
                  />

                  <Select value={propType} onValueChange={setPropType}>
                    <SelectTrigger
                      aria-label="Property type"
                      className="w-full shrink-0 cursor-pointer border-none bg-transparent font-sans text-sm text-ink shadow-none sm:w-[155px]"
                    >
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border border-line bg-surface">
                      {PROPERTY_TYPES.map((t) => (
                        <SelectItem
                          key={t}
                          value={t}
                          className="font-sans text-sm text-ink-soft focus:bg-sunken focus:text-ink"
                        >
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    type="submit"
                    className="h-11 shrink-0 cursor-pointer gap-2 rounded-lg bg-brand px-6 font-sans text-sm font-semibold text-white hover:bg-brand-hover"
                  >
                    <Search size={15} strokeWidth={2.4} />
                    Search
                  </Button>
                </div>
              </motion.form>
            </div>
          </div>

          {selected && (
            <motion.div
              variants={itemVariants}
              initial={false}
              animate="visible"
              className="hidden w-full max-w-[380px] shrink-0 self-center lg:block lg:w-[320px] lg:self-end xl:w-[360px]"
            >
              <PropertyCard key={selected.id} listing={selected} compact />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;


