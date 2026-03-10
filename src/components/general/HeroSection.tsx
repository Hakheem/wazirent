"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, CheckCircle2, BedDouble, Bath, Maximize2 } from "lucide-react";


const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TABS = ["Buy", "Rent", "Lease", "Land"] as const;
type Tab = (typeof TABS)[number];

const PROPERTY_TYPES = ["All Types", "Apartment", "House", "Land", "Commercial", "Villa", "Studio"];

const STATS = [
  { value: "2,400", suffix: "+", label: "Active Listings" },
  { value: "380",   suffix: "+", label: "Verified Agents"  },
  { value: "12",    suffix: "+", label: "Cities"   },
];

interface HeroProps {
  backgroundImageSrc?: string;
  featuredImageSrc?: string;
}

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_OUT } },
};

const visualVariants: Variants = {
  hidden:  { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.4, ease: EASE_OUT } },
};

const cardVariants: Variants = {
  hidden:  { opacity: 0, y: 40, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, delay: 0.55, ease: EASE_OUT } },
};

const cardBgVariants: Variants = {
  hidden:  { opacity: 0, y: 30, scale: 0.94 },
  visible: { opacity: 0.6, y: 0, scale: 1, transition: { duration: 0.7, delay: 0.8, ease: EASE_OUT } },
};

const badgeFloatVariants: Variants = {
  hidden:  { opacity: 0, x: -24, y: 8 },
  visible: { opacity: 1, x: 0, y: 0, transition: { duration: 0.6, delay: 1.05, ease: EASE_OUT } },
};

const scrollHintVariants: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { delay: 1.3, duration: 0.5 } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function HeroSection({ backgroundImageSrc, featuredImageSrc }: HeroProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("Buy");
  const [query, setQuery]         = useState("");
  const [propType, setPropType]   = useState("All Types");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("category", activeTab.toLowerCase());
    if (query.trim())             params.set("q", query.trim());
    if (propType !== "All Types") params.set("type", propType.toLowerCase());
    router.push(`/properties?${params.toString()}`);
  }

  return (
    <section
      aria-label="Property search"
      className="relative grid grid-cols-1 lg:grid-cols-2 lg:min-h-screen w-full overflow-hidden bg-[#0F0F0F]"
    >
      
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

      {/* LAYER 1 — Base dark overlay over the full section */}
      <div className="absolute inset-0 z-[1] bg-[#0F0F0F]/80" />

      {/* LAYER 2 — Gradient from left: rgba(10,8,4,0.6) to transparent (full width) */}
      <div 
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{ background: "linear-gradient(to right, rgba(10,8,4,0.6) 0%, transparent 30%)" }}
      />

      {/* LAYER 3 — Second gradient: transparent to transparent (for depth) */}
      <div 
        className="absolute inset-0 z-[2] pointer-events-none mix-blend-overlay"
        style={{ background: "linear-gradient(to right, transparent, rgba(0,0,0,0.2) 50%, transparent)" }}
      />

      {/* LAYER 4 — subtle vignette for depth */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{ background: "radial-gradient(ellipse 120% 100% at 50% 100%, rgba(15,15,15,0.5) 0%, transparent 70%)" }}
      />

<section className='padded mx-auto items-center'>
      {/* ── Left: Content  ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-3 flex flex-col justify-center
                   pt-28 pb-20
                   lg:pt-36 lg:pb-24"
      >


        {/* Eyebrow */}
        <motion.div variants={itemVariants} className="flex items-center gap-3 mb-4 md:mb-6">
          <span className="w-10 h-px bg-[#C9A84C] shrink-0" />
          <span className="font-sans text-[9px] md:text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]">
            East Africa&apos;s Premium Property Marketplace
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={itemVariants}
          className="font-serif font-light leading-[1.05] tracking-[-0.01em] text-[#F0EDE6] mb-7
                     text-5xl sm:text-6xl md:text-[64px] lg:text-[72px] xl:text-[82px]"
        >
          Find Your<br />
          <em className="text-gold-shimmer not-italic">Perfect Place</em><br />
          to Call Home
        </motion.h1>

        {/* Subheading */}
        <motion.p
          variants={itemVariants}
          className="font-sans text-base font-light text-[#8A8680] leading-[1.75] max-w-[450px] mb-12"
        >
          Browse thousands of verified properties for sale, rent, or lease across
          Kenya and East Africa. Connect directly with trusted agents and owners.
        </motion.p>

        {/* Search widget */}
        <motion.form
          variants={itemVariants}
          onSubmit={handleSearch}
          role="search"
          aria-label="Search properties"
          className="bg-[#1E1E1E] border border-white/[0.08] rounded-[4px] overflow-hidden mb-10
                     focus-within:border-[rgba(201,168,76,0.25)] transition-colors duration-300"
        >
          <div role="tablist" aria-label="Property category" className="flex border-b border-white/[0.06]">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className="relative px-4 py-[11px] sm:px-5 font-sans text-[12px] font-normal
                           tracking-[0.06em] uppercase bg-transparent border-none cursor-pointer
                           transition-colors duration-200"
                style={{ color: activeTab === tab ? "#C9A84C" : "#5A5750" }}
              >
                {tab}
                {activeTab === tab && (
                  <motion.span
                    layoutId="search-tab-indicator"
                    className="absolute -bottom-px left-0 right-0 h-px bg-[#C9A84C]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center">
            <label htmlFor="hero-location" className="sr-only">Search by location</label>
          <input
  id="hero-location"
  type="text"
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  placeholder="Search by city, area, or estate…"
  autoComplete="off"
  className="flex-1 min-w-0 px-5 py-4 bg-transparent border-none
             outline-none focus:outline-none active:outline-[#F0EDE6]/10
             font-sans text-sm font-light text-[#F0EDE6] placeholder:text-[#5A5750] rounded-none "
/>
            <div className="w-px h-6 bg-white/[0.08] shrink-0" aria-hidden="true" />
            <Select value={propType} onValueChange={setPropType}>
              <SelectTrigger className="w-[130px] sm:w-[140px] border-none bg-transparent shadow-none
                                        text-[#8A8680] font-sans text-sm font-light focus:ring-0 shrink-0">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent className="bg-[#1E1E1E] border border-white/10 rounded-[4px]">
                {PROPERTY_TYPES.map((t) => (
                  <SelectItem key={t} value={t}
                    className="font-sans text-[13px] text-[#8A8680] focus:text-[#F0EDE6] focus:bg-white/5">
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="submit"
              className="m-2 font-sans text-[13px] font-semibold tracking-[0.04em] shrink-0
                         bg-[#C9A84C] text-[#0F0F0F] border border-[#C9A84C] rounded-[3px]
                         hover:bg-[#E2C47A] hover:border-[#E2C47A] gap-1.5 h-auto py-2.5 px-4 sm:px-5"
            >
              <Search size={13} strokeWidth={2.5} />
              <span className="hidden sm:inline">Search</span>
            </Button>
          </div>
        </motion.form>

        {/* Stats */}
        <motion.div variants={itemVariants} className="flex items-center flex-wrap gap-y-4" aria-label="Platform statistics">
          {STATS.map(({ value, suffix, label }, i) => (
            <div key={label} className="flex items-center">
              {i > 0 && <div className="w-px h-9 bg-white/[0.08] mx-6 lg:mx-7" aria-hidden="true" />}
              <div>
                <div className="font-serif text-[20px] md:text-[28px] font-medium text-[#F0EDE6] leading-none mb-1"
                     aria-label={`${value}${suffix} ${label}`}>
                  {value}<span className="text-[#C9A84C]">{suffix}</span>
                </div>
                <div className="font-sans text-[11px] font-normal tracking-[0.08em] uppercase text-[#5A5750]">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Right: Visual panel  ── */}
      <motion.div
        variants={visualVariants}
        initial="hidden"
        animate="visible"
        aria-hidden="true"
        className="hidden lg:block relative z-2 lg:-top-16 overflow-hidden"
      >
       

        {/* Geometric accent */}
        <svg viewBox="0 0 200 200" fill="none"
          className="absolute top-6 right-6 lg:top-[35%] lg:left-0  w-[200px] h-[200px] opacity-[0.06] z-0">
          <rect x="10" y="10" width="180" height="180" stroke="#C9A84C" strokeWidth="0.5" />
          <rect x="30" y="30" width="140" height="140" stroke="#C9A84C" strokeWidth="0.5" />
          <line x1="10"  y1="10"  x2="30"  y2="30"  stroke="#C9A84C" strokeWidth="0.5" />
          <line x1="190" y1="10"  x2="170" y2="30"  stroke="#C9A84C" strokeWidth="0.5" />
          <line x1="10"  y1="190" x2="30"  y2="170" stroke="#C9A84C" strokeWidth="0.5" />
          <line x1="190" y1="190" x2="170" y2="170" stroke="#C9A84C" strokeWidth="0.5" />
          <circle cx="100" cy="100" r="50" stroke="#C9A84C" strokeWidth="0.5" />
          <circle cx="100" cy="100" r="30" stroke="#C9A84C" strokeWidth="0.5" />
        </svg>

        {/* Cards stacking container */}
        <div className="absolute inset-0 flex items-center justify-center z-[1]">
        
          <div className="relative w-[380px]">

            {/* ── Decorative stacked card (behind main card) ── */}
            <motion.div
              variants={cardBgVariants}
              initial="hidden"
              animate="visible"
              className="absolute z-[0] rounded-[10px] overflow-hidden
                         bg-[#1A1A1A] border border-white/[0.07]
                         shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
              style={{
                width: "88%",
                top: "-20px",
                right: "-26px",
              }}
            >
              {/* Faint lineart only  */}
              <div className="h-[145px] bg-[#161616] flex items-center justify-center">
                <HouseLineart size={100} opacity={0.09} />
              </div>
              <div className="px-4 py-3">
                <div className="font-serif text-[16px] font-medium text-[#5A5750] mb-0.5">KES 8.2M</div>
                <div className="font-sans text-[12px] text-[#3A3730]">3 Bed · Kilimani, Nairobi</div>
              </div>
            </motion.div>

            {/* ── Main property card ── */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="relative z-[1] bg-[#1E1E1E] border border-white/[0.09] rounded-[10px] overflow-hidden
                         shadow-[0_40px_100px_rgba(0,0,0,0.65)]"
            >
              {/* Card image */}
              <div className="relative h-[220px] overflow-hidden
                              bg-gradient-to-br from-[#2a1f0a] via-[#1a1208] to-[#0d0d0d]
                              flex items-center justify-center">
                {featuredImageSrc ? (
                  <>
                    <Image
                      src={featuredImageSrc}
                      alt="Featured property"
                      fill
                      className="object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-[#0F0F0F]/25" />
                  </>
                ) : (
                  <HouseLineart size={150} opacity={0.13} />
                )}

                <Badge className="absolute top-4 left-4 z-[1]
                                  bg-[#C9A84C] text-[#0F0F0F] font-sans text-[10px]
                                  font-semibold tracking-[0.1em] uppercase
                                  rounded-[2px] border-none hover:bg-[#C9A84C]">
                  For Sale
                </Badge>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Save property"
                  className="absolute top-4 right-4 z-[1] w-9 h-9
                             bg-[rgba(15,15,15,0.7)] rounded-full border-none cursor-pointer
                             flex items-center justify-center backdrop-blur-sm"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8A8680" strokeWidth="1.5">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </motion.button>
              </div>

              {/* Body */}
              <div className="px-5 pt-5 pb-4">
                <div className="font-serif text-[24px] font-medium text-[#F0EDE6] mb-1">
                  KES 12.5M{" "}
                  <span className="font-sans text-[14px] font-light text-[#5A5750]">/asking</span>
                </div>
                <div className="font-sans text-[14px] text-[#8A8680] mb-4">
                  4 Bed Villa · Karen, Nairobi
                </div>
                <div className="flex gap-4">
                  {[
                    { Icon: BedDouble, label: "4 Beds"  },
                    { Icon: Bath,      label: "3 Baths" },
                    { Icon: Maximize2, label: "320 m²"  },
                  ].map(({ Icon, label }) => (
                    <span key={label} className="flex items-center gap-1.5 font-sans text-[13px] text-[#5A5750]">
                      <Icon size={14} strokeWidth={1.5} />
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[rgba(201,168,76,0.1)]
                                  border border-[rgba(201,168,76,0.25)]
                                  flex items-center justify-center
                                  font-serif text-[12px] text-[#C9A84C]">
                  HJ
                  </div>
                  <span className="font-sans text-[12px] text-[#5A5750]">Hector John · Agent</span>
                </div>
                <motion.button
                  whileHover={{ background: "rgba(201,168,76,0.22)" }}
                  className="bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)]
                             text-[#C9A84C] font-sans text-[12px] font-medium tracking-[0.05em]
                             px-3.5 py-1.5 rounded-[2px] cursor-pointer transition-colors duration-200"
                >
                  Contact
                </motion.button>
              </div>
            </motion.div>

            {/* ── Verified badge — floats in front of both cards ── */}
            <motion.div
              variants={badgeFloatVariants}
              initial="hidden"
              animate="visible"
              className="absolute z-[2] bottom-30 -right-14
                         bg-[#1E1E1E] border border-[#1e1e1e]/90
                         rounded-[8px] px-5 py-4 flex items-center gap-3.5
                         shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
            >
              <div className="w-10 h-10 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)]
                              rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 size={18} stroke="#C9A84C" strokeWidth={1.5} />
              </div>
              <div>
                <div className="font-serif text-[18px] font-medium text-[#F0EDE6] leading-none">
                  Verified Listings
                </div>
                <div className="font-sans text-[12px] text-[#5A5750] mt-1">
                  All agents are ID-verified
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </motion.div>
      </section>

      {/* Scroll hint */}
      <motion.div
        variants={scrollHintVariants}
        initial="hidden"
        animate="visible"
        aria-hidden="true"
        className="absolute bottom-9 left-6 md:left-12 lg:left-20 hidden lg:flex items-center gap-3 z-[3]"
      >
        <motion.span
          animate={{ scaleX: [0, 1, 1], opacity: [0, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="block w-8 h-px bg-[#C9A84C] origin-left"
        />
        <span className="font-sans text-[11px] tracking-[0.12em] uppercase text-[#5A5750]">
          Scroll to explore
        </span>
      </motion.div>
    </section>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function HouseLineart({ size = 130, opacity = 0.13 }: { size?: number; opacity?: number }) {
  return (
    <svg viewBox="0 0 150 150" fill="none" style={{ width: size, height: size, opacity }}>
      <rect x="20" y="60" width="80" height="50" stroke="#C9A84C" strokeWidth="1" />
      <polygon points="10,60 60,20 110,60" stroke="#C9A84C" strokeWidth="1" fill="none" />
      <rect x="45" y="80" width="30" height="30" stroke="#C9A84C" strokeWidth="1" />
      <rect x="25" y="70" width="18" height="20" stroke="#C9A84C" strokeWidth="0.8" />
      <rect x="77" y="70" width="18" height="20" stroke="#C9A84C" strokeWidth="0.8" />
    </svg>
  );
}


