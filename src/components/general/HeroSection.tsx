"use client";

import { useState } from "react";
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

interface SiteStats {
  totalListings?: number;
  activeListings?: number;
  featuredListings?: number;
  agents?: number;
  citiesCount?: number;
}

interface HeroProps {
  backgroundImageSrc?: string;
  stats?: SiteStats;
  randomListing?: ListingWithAgent | null;
}

const divVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT },
  },
};

export default function HeroSection({
  backgroundImageSrc = "/larkwell-dusk.webp",
  stats,
  randomListing,
}: HeroProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("Buy");
  const [query, setQuery] = useState("");
  const [propType, setPropType] = useState("All Types");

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

  const activeCount =
    (stats?.activeListings ?? stats?.totalListings ?? 0).toLocaleString?.() ??
    String(stats?.activeListings ?? stats?.totalListings ?? 0);

  return (
    <section
      aria-label="Property search"
      className="w-full p-2 sm:p-3 lg:p-4 pt-[84px] sm:pt-[92px] bg-paper"
    >
      <div className="relative min-h-[calc(100svh-6.5rem)] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-line shadow-lift flex flex-col justify-between">
        {/* Background image */}
        {backgroundImageSrc && (
          <div className="absolute inset-0 z-0">
            <Image
              src={backgroundImageSrc}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
              aria-hidden="true"
            />
          </div>
        )}

        {/* Scrims for legibility over dusk photography */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              "linear-gradient(105deg, rgba(23,20,15,0.82) 0%, rgba(23,20,15,0.52) 52%, rgba(23,20,15,0.28) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-48 z-[1] pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(23,20,15,0.72), transparent)",
          }}
        />

        {/* Foreground content */}
        <div className="relative z-10 flex-1 flex flex-col justify-between py-8 sm:py-12 lg:py-14 gap-10">
          {/* Top/Left copy */}
          <motion.div
            variants={divVariants}
            initial="hidden"
            animate="visible"
            className="max-w-[660px] pt-2"
          >
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-md bg-ink/65 border border-white/15 backdrop-blur-md mb-5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold-light shrink-0" />
              <span className="font-sans text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FAF8F4]">
                East Africa&apos;s Premium Property Marketplace
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-serif font-light leading-[1.04] tracking-[-0.015em] text-[#FAF8F4] mb-5 text-4xl sm:text-6xl lg:text-[72px]"
            >
              Find Your{" "}
              <em className="not-italic text-gold-light">Perfect Place</em> to
              Call Home
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="font-sans text-sm sm:text-base font-light text-[#FAF8F4]/85 leading-[1.7] max-w-[490px] mb-7"
            >
              Browse thousands of verified properties for sale, rent, or lease
              across Kenya and East Africa. Connect directly with trusted agents
              and owners.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex items-center flex-wrap gap-y-3"
              aria-label="Platform statistics"
            >
              {[
                { value: activeCount, suffix: "+", label: "Active Listings" },
                {
                  value: String(stats?.agents ?? 0),
                  suffix: "+",
                  label: "Verified Agents",
                },
                {
                  value: String(stats?.citiesCount ?? 0),
                  suffix: "+",
                  label: "Cities",
                },
              ].map(({ value, suffix, label }, i) => (
                <div key={label} className="flex items-center">
                  {i > 0 && (
                    <div
                      className="w-px h-7 bg-white/20 mx-5 sm:mx-6"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <div className="font-serif text-xl sm:text-2xl font-medium text-[#FAF8F4] leading-none mb-1">
                      {value}
                      <span className="text-gold-light">{suffix}</span>
                    </div>
                    <div className="font-sans text-[10px] tracking-[0.1em] uppercase text-[#FAF8F4]/70">
                      {label}
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Bottom row: Filter/Search bar (left) + PropertyCard (right/bottom) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6">
            <motion.form
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              onSubmit={handleSearch}
              role="search"
              aria-label="Search properties"
              className="lg:col-span-7 xl:col-span-8 bg-surface/95 backdrop-blur-md border border-line rounded-xl p-2 shadow-pop focus-within:border-gold transition-colors"
            >
              <div
                role="tablist"
                aria-label="Property category"
                className="flex flex-wrap gap-1 px-1 pb-2 mb-2 border-b border-line"
              >
                {TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab)}
                      className={`relative px-3.5 py-1.5 rounded-lg font-sans text-xs font-medium tracking-[0.04em] cursor-pointer transition-colors ${
                        active
                          ? "bg-ink text-surface"
                          : "text-ink-muted hover:text-ink hover:bg-sunken"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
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
                  className="flex-1 min-w-0 px-3.5 py-2.5 bg-transparent border-none outline-none font-sans text-sm text-ink placeholder:text-ink-muted"
                />

                <div
                  className="hidden sm:block w-px h-7 bg-line shrink-0"
                  aria-hidden="true"
                />

                <Select value={propType} onValueChange={setPropType}>
                  <SelectTrigger className="w-full sm:w-[155px] border border-line sm:border-none bg-sunken sm:bg-transparent shadow-none text-ink font-sans text-sm focus:ring-0 shrink-0">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border border-line rounded-lg">
                    {PROPERTY_TYPES.map((t) => (
                      <SelectItem
                        key={t}
                        value={t}
                        className="font-sans text-sm text-ink-soft focus:text-ink focus:bg-sunken"
                      >
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="submit"
                  className="font-sans text-sm font-semibold shrink-0 bg-ink text-surface hover:bg-ink-soft rounded-lg gap-2 h-11 px-5 cursor-pointer"
                >
                  <Search size={15} strokeWidth={2.2} />
                  <span>Search</span>
                </Button>
              </div>
            </motion.form>

            {randomListing && (
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="lg:col-span-5 xl:col-span-4 w-full max-w-[380px] lg:ml-auto"
              >
                <div className="rounded-2xl overflow-hidden shadow-pop ring-1 ring-white/20 [&>div]:bg-surface [&>div]:from-surface [&>div]:to-surface [&>div]:border-line [&>div_h3]:text-ink [&>div_.text-\[\#F0EDE6\]]]:text-ink [&>div_.text-\[\#8A8680\]]]:text-ink-muted">
                  <PropertyCard listing={randomListing} />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

