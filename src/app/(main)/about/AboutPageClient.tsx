"use client";

import React from "react";
import { motion, type Variants, type BezierDefinition } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Quote,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Container from "@/components/layout/Container";
import type { ListingWithAgent } from "@/actions/listing";
import { LISTING_TYPE_LABELS } from "@/lib/listings";

const EASE_OUT: BezierDefinition = [0.22, 1, 0.36, 1];

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1, ease: EASE_OUT },
  },
};

const heroDivVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_OUT },
  },
};

export interface AboutSiteStats {
  totalListings: number;
  activeListings: number;
  featuredListings: number;
  agents: number;
  citiesCount: number;
}

interface AboutPageClientProps {
  stats: AboutSiteStats;
  curatedListings: ListingWithAgent[];
}

function formatPrice(price: number): string {
  return `KES ${Number(price).toLocaleString("en-KE")}`;
}

export default function AboutPageClient({
  stats,
  curatedListings,
}: AboutPageClientProps) {
  const activeCountLabel = `${stats.activeListings.toLocaleString("en-KE")}${
    stats.activeListings > 0 ? "+" : ""
  }`;

  const philosophyStats = [
    {
      label: "Active Listings",
      value: stats.activeListings.toLocaleString("en-KE"),
    },
    {
      label: "Featured Spaces",
      value: stats.featuredListings.toLocaleString("en-KE"),
    },
    { label: "Verified Agents", value: stats.agents.toLocaleString("en-KE") },
    { label: "Cities", value: stats.citiesCount.toLocaleString("en-KE") },
  ];

  return (
    <main className="min-h-screen font-sans">
      {/* HERO SECTION */}
      <section className="w-full p-3 sm:p-4 lg:p-5">
        <div className="relative flex min-h-[calc(100svh-1.5rem)] w-full overflow-hidden rounded-3xl sm:min-h-[calc(100svh-2rem)] lg:min-h-[calc(100svh-2.5rem)]">
          <Image
            src="/larkwell-dusk.webp"
            alt="Luxury architectural interior"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* Full linear gradient from bottom-left to right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(75deg, rgba(23,20,15,0.92) 0%, rgba(23,20,15,0.74) 48%, rgba(23,20,15,0.36) 100%)",
            }}
          />

          <div className="relative z-20 flex w-full items-end pb-20 pt-40">
            <Container className="mx-auto">
              <motion.div
                variants={heroDivVariants}
                initial={false}
                animate="visible"
                className="grid grid-cols-1 items-end gap-12 lg:grid-cols-2"
              >
                <motion.div variants={heroItemVariants}>
                  <span className="mb-6 inline-block border-l-2 border-[#C9A84C] pl-4 font-sans text-[11px] uppercase tracking-[0.3em] text-[#C9A84C]">
                    Est. 2027 — WaziRent
                  </span>
                  <h1 className="font-serif text-[clamp(3rem,10vw,6rem)] font-light leading-none tracking-tight text-white">
                    We curate spaces
                    <br />
                    <span className="italic text-gold">
                      for intentional living.
                    </span>
                  </h1>
                </motion.div>

                <motion.div
                  variants={heroItemVariants}
                  className="space-y-6 lg:border-l lg:border-white/10 lg:pl-12"
                >
                  <p className="font-sans text-lg leading-relaxed text-[#E0DDD6]">
                    WaziRent connects discerning renters and buyers directly
                    with verified homes across East Africa. Every listing is
                    vetted before it goes live, so what you see is real,
                    transparent, and ready to move into.
                  </p>
                  <div className="flex gap-6 pt-4">
                    <div>
                      <p className="font-serif text-3xl text-white">
                        {activeCountLabel}
                      </p>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-[#C9A84C]">
                        Active Listings
                      </p>
                    </div>
                    <div>
                      <p className="font-serif text-3xl text-white">
                        {stats.agents.toLocaleString("en-KE")}
                      </p>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-[#C9A84C]">
                        Agents
                      </p>
                    </div>
                    <div>
                      <p className="font-serif text-3xl text-white">98%</p>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-[#C9A84C]">
                        Client retention
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </Container>
          </div>
        </div>
      </section>

      <Container className="mx-auto">
        {/* ── PHILOSOPHY ── */}
        <section className="border-b border-white/5 py-24">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-10"
            >
              <motion.div variants={fadeInUp} className="space-y-6">
                <h2 className="font-serif text-4xl leading-tight md:text-5xl">
                  A radical commitment to <br />
                  <span className="italic text-gold-ink">transparency.</span>
                </h2>
                <div className="h-px w-20 bg-gold" />
              </motion.div>

              <motion.div
                variants={fadeInUp}
                className="space-y-6 text-lg text-[#4b4b4b] leading-relaxed"
              >
                <p>
                  The real estate industry has long relied on information
                  asymmetry. At WaziRent, we&apos;ve dismantled that. Every
                  property on our platform undergoes {" "}
                  <span className="font-semibold ">
                    inspection
                  </span>{" "}
                  before it ever reaches your screen.
                </p>
                <p>
                  From structural integrity and thermal efficiency to
                  neighborhood noise profiles, we provide the data points that
                  others overlook. We don&apos;t just show you the polished
                  surfaces; we show you the soul of the building.
                </p>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Link
                  href="/properties"
                  className="group inline-flex items-center gap-2 border-b border-transparent pb-1 font-sans leading-relaxed text-brand transition-all hover:brand-hover"
                >
                  <span>View available listings</span>
                  <ArrowRight
                    size={12}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </motion.div>

              {/* Stats Grid */}
              <motion.div
                variants={fadeInUp}
                className="grid grid-cols-2 gap-8 pt-8"
              >
                {philosophyStats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-serif text-3xl text-">
                      {stat.value}
                    </p>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-[#]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              variants={scaleIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="relative grid grid-cols-2 gap-4"
            >
              <div className="space-y-4">
                <div className="aspect-[3/4] overflow-hidden rounded-sm bg-white/5">
                  <Image
                    src="/hero_bg.webp"
                    alt="Modern architecture"
                    width={400}
                    height={533}
                    className="h-full w-full object-cover grayscale transition-all duration-700 hover:grayscale-0"
                  />
                </div>
                <div className="aspect-video overflow-hidden rounded-sm bg-white/5">
                  <Image
                    src="/luxury_villa.png"
                    alt="Interior detail"
                    width={400}
                    height={225}
                    className="h-full w-full object-cover grayscale transition-all duration-700 hover:grayscale-0"
                  />
                </div>
              </div>
              <div className="pt-12">
                <div className="aspect-[4/5] overflow-hidden rounded-sm bg-white/5">
                  <Image
                    src="/facade.jpg"
                    alt="Luxury interior"
                    width={400}
                    height={500}
                    className="h-full w-full object-cover transition-all duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

      
        {/* ── FEATURED COLLECTIONS – ── */}
        {curatedListings.length > 0 && (
          <section className="border-b border-white/5 py-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16 flex flex-col items-end justify-between gap-6 md:flex-row"
            >
              <div>
                <h2 className="mt-4 font-serif text-3xl uppercase md:text-4xl">
                  Discover homes perfectly
                  <br />
                  matched to your lifestyle
                </h2>
              </div>
              <Button variant="ghost" asChild>
                <Link
                  href="/properties"
                  className="group flex items-center gap-2 border-b border-white/10 px-3 pb-1 text-sm transition-all hover:border-[#C9A84C]"
                >
                  <span>View All</span>
                  <ChevronRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </Button>
            </motion.div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {curatedListings.map((property, idx) => {
                const typeLabel =
                  LISTING_TYPE_LABELS[property.type] ?? property.type;
                return (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="group cursor-pointer"
                  >
                    <Link
                      href={`/properties/${property.slug}`}
                      className="block no-underline"
                    >
                      <div className="relative mb-5 aspect-square overflow-hidden rounded-md">
                        <Image
                          src={
                            property.images?.[0] ?? "/placeholder-property.jpg"
                          }
                          alt={property.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-103"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="truncate text-xl font-medium transition-colors group-hover:text-brand">
                            {property.title}
                          </h3>
                          <p className="mt-1 truncate font-sans text-sm text-[#4b4b4b]">
                            {property.city}, {property.county} · {typeLabel}
                          </p>
                        </div>
                        <p className="shrink-0 text-xl font-medium ">
                          {formatPrice(property.price)}
                        </p>
                      </div>
                      <div className="mt-3 flex gap-4 border-t border-white/5 pt-3 text-xs text-[#8A8680]">
                        {property.beds != null && (
                          <span>{property.beds} beds</span>
                        )}
                        {property.baths != null && (
                          <span>{property.baths} baths</span>
                        )}
                        {property.sizeSqm != null && (
                          <span>{property.sizeSqm} m²</span>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* FOUNDER'S NOTE */}
        <section className="border-b border-white/5 py-32">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              viewport={{ once: true }}
              className="relative lg:col-span-5"
            >
              <div className="aspect-square h-[500px] w-[15rem] overflow-hidden rounded-full border-2 border-brand/40">
                <Image
                  src="/Profile Image.png"
                  alt="Hector - Founder"
                  fill
                  className="rounded-full object-cover object-center grayscale transition-all duration-500 hover:grayscale-0"
                />
              </div>
              <Quote
                size={40}
                className="absolute -bottom-4 -right-4 text-[#C9A84C]/20"
              />
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-8 lg:col-span-7"
            >
              <motion.div variants={fadeInUp} className="space-y-6">
                <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-gold-ink lg:mb-4">
                  Founder&apos;s Note
                </span>
                <blockquote className="font-serif text-2xl italic leading-relaxed text-muted-foreground md:text-3xl">
                  &ldquo;The future of real estate isn&apos;t found in the
                  volume of listings, but in the quality of the life those
                  listings facilitate. At WaziRent, we aren&apos;t just selling
                  four walls; we are curating the backdrop of your most
                  important memories.&rdquo;
                </blockquote>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <p className="font-sans text-sm uppercase tracking-widest text-muted-foreground">
                  Hector
                </p>
                <p className="mt-1 font-sans text-xs text-[#5A5750]">
                  Founder &amp; Lead Curator
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

       {/* ── OFFICES / CONTACT – Refined Footer CTA ── */}
      <section className="py-28 rounded-xl  bg-surface">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="font-serif text-4xl md:text-5xl uppercase leading-tight">
              Ready to find your<br />next perspective?
            </h2>
               {/* Subtext */}
              <p className="font-sans text-[#8A8680]
                            leading-[1.8] mb-10">
                Over 1,400 verified listings across Kenya and East Africa.
                Trusted agents, transparent pricing, and a platform built
                to get you home faster.
            </p>
            
                 {/* Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/properties"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5
                             bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                             font-semibold tracking-[0.04em] rounded-[4px] no-underline
                             hover:bg-[#E2C47A] transition-colors duration-200"
                >
                  <Search size={14} strokeWidth={2.5} aria-hidden="true" />
                  Browse Properties
                </Link>
                <Link
                  href="/agents"
                  className="inline-flex items-center gap-2 px-7 py-3.5
                             bg-transparent text-[#4b4b4b] font-sans text-[13px]
                             font-medium tracking-[0.04em] rounded-[4px] no-underline
                             border border-[#4b4b4b] hover:border-[rgba(201,168,76,0.45)] hover:text-[#C9A84C]
                             transition-all duration-200"
                >
                  Find an Agent
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
         
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="aspect-square bg-white/5 overflow-hidden rounded-md">
              <Image 
                src="/photo-16.avif"
                alt="Office interior"
                width={300}
                height={300}
                className="object-cover w-full h-full transition-all duration-700"
              />
            </div>
            <div className="aspect-square bg-white/5 overflow-hidden mt-8 rounded-md">
              <Image 
                src="/house.avif"
                alt="Office exterior"
                width={300}
                height={300}
                className="object-cover w-full h-full transition-all duration-700"
              />
            </div>
          </motion.div>
        </div>
      </section>
 
      </Container>
    </main>
  );
}
