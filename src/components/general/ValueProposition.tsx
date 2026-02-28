"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Search, Heart, ShieldCheck, Zap, TrendingUp, Users, Star } from "lucide-react";


const TENANT_CARDS = [
  {
    Icon:        Search,
    title:       "Find Faster",
    description: "Smart filters cut through thousands of listings in seconds. Search by neighbourhood, commute, school district, or lifestyle — and only see what's actually available.",
  },
  {
    Icon:        Heart,
    title:       "Save & Compare",
    description: "Shortlist your favourites, compare them side by side, and share with family before you decide. No more lost tabs or forgotten addresses.",
  },
  {
    Icon:        ShieldCheck,
    title:       "Zero Scam Risk",
    description: "Every listing is reviewed before it goes live. Every agent is ID-verified. You only deal with real people, real properties.",
  },
];

const AGENT_CARDS = [
  {
    Icon:        Zap,
    title:       "Instant Lead Alerts",
    description: "The moment a serious buyer or renter expresses interest in your listing, you're notified instantly. No waiting, no missed opportunities.",
  },
  {
    Icon:        TrendingUp,
    title:       "More Visibility",
    description: "Your listings reach thousands of active property seekers across Kenya and East Africa — buyers who are ready, not just browsing.",
  },
  {
    Icon:        Users,
    title:       "Build Your Brand",
    description: "A verified agent profile, real client reviews, and a portfolio of listings — everything you need to stand out in a crowded market.",
  },
];

const CAROUSEL_IMAGES = [
  { src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80", alt: "Luxury villa with pool" },
  { src: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=600&q=80", alt: "Modern apartment interior" },
  { src: "https://images.unsplash.com/photo-1600566753190-17f0bb2a6c3e?w=600&q=80", alt: "Elegant townhouse exterior" },
  { src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80", alt: "Open plan living room" },
  { src: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80", alt: "Contemporary home facade" },
  { src: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&q=80", alt: "Luxury property with landscaping" },
  { src: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80", alt: "Bright modern kitchen" },
  { src: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80", alt: "Grand entrance and driveway" },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];


function ValueCard({
  Icon,
  title,
  description,
  delay = 0,
  inView,
}: {
  Icon: React.ElementType;
  title: string;
  description: string;
  delay?: number;
  inView: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className="wr-bg-card border border-white/[0.07] rounded-[6px] p-6 flex-1
                 hover:border-[rgba(201,168,76,0.2)] transition-colors duration-300 group"
    >
      <motion.div
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay }}
        className="mb-4 text-[#C9A84C]"
        aria-hidden="true"
      >
        <Icon size={20} strokeWidth={1.4} />
      </motion.div>
      <h3 className="font-sans text-[15px] font-semibold h-text mb-2 tracking-tight">
        {title}
      </h3>
      <p className="font-sans text-[13px] font-light p-text leading-[1.75]">
        {description}
      </p>
    </motion.div>
  );
}


function VerticalCarousel() {
  const items = [...CAROUSEL_IMAGES, ...CAROUSEL_IMAGES, ...CAROUSEL_IMAGES];

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">

      {/* Top fade */}
      <div
        className="absolute top-0 left-0 right-0 h-20 z-[2] pointer-events-none"
        style={{ background: "linear-gradient(to bottom, #141414 0%, transparent 100%)" }}
      />
      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-20 z-[2] pointer-events-none"
        style={{ background: "linear-gradient(to top, #141414 0%, transparent 100%)" }}
      />

      {/* Scrolling track */}
      <div
        className="flex flex-col gap-3"
        style={{ animation: "wr-scroll-up 60s linear infinite" }}
      >
        {items.map((img, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-md shrink-0
                     transition-all duration-500 cursor-pointer"
            style={{ height: "180px" }}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              className="object-cover"
              sizes="25vw"
            />
            <div className="absolute inset-0 bg-[#0F0F0F]/30 hover:bg-transparent transition-colors duration-500" />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes wr-scroll-up {
          0%   { transform: translateY(0); }
          100% { transform: translateY(-33.333%); }
        }
      `}</style>
    </div>
  );
}


export default function ValueProposition() {
  const ref    = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      ref={ref}
      aria-labelledby="value-prop-heading"
      className=" py-24 overflow-hidden"
    >
      <div className="padded mx-auto">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between
                     gap-6 mb-14 border-t border-white/[0.06] pt-12"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                Platform Value
              </span>
            </div>
            <h2
              id="value-prop-heading"
              className="font-serif font-light text-[#F0EDE6] leading-[1.08] text-3xl md:text-4xl lg:text-[46px] max-w-2xl mx-auto uppercase">
              Unlock more value<br />
              <em className="text-gold-shimmer not-italic">with WaziRent</em>
            </h2>

             
          </div>

          <Link
            href="/properties"
            className="w-fit inline-flex items-center gap-2 px-6 py-3
                       bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                       font-semibold tracking-[0.04em] rounded-[4px] no-underline
                       hover:bg-[#E2C47A] transition-colors duration-200 shrink-0 mb-1"
          >
            Explore Properties
            <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </motion.div>


        <div
          className="grid grid-cols-1 lg:grid-cols-3 space-y-4 md:space-y-0 gap-12 md:gap-6 lg:gap-6"
          style={{ gridTemplateRows: "610px" }}
        >

          {/* ── Left: Buyers & Renters ── */}
          <div className="flex flex-col gap-4 h-full">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="flex items-center gap-2"
            >
              <Star size={12} stroke="#C9A84C" strokeWidth={2} aria-hidden="true" />
              <span className="font-sans text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9A84C]">
                For Buyers &amp; Renters
              </span>
            </motion.div>

            {TENANT_CARDS.map(({ Icon, title, description }, i) => (
              <ValueCard
                key={title}
                Icon={Icon}
                title={title}
                description={description}
                delay={0.15 + i * 0.1}
                inView={inView}
              />
            ))}
          </div>

          {/* Center: Carousel  */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            className="relative hidden lg:block h-full"
          >
            <VerticalCarousel />
          </motion.div>

          {/* ── Right: Agents & Owners ── */}
          <div className="flex flex-col gap-4 h-full">
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="flex items-center gap-2"
            >
              <Star size={12} stroke="#C9A84C" strokeWidth={2} aria-hidden="true" />
              <span className="font-sans text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C9A84C]">
                For Agents &amp; Owners
              </span>
            </motion.div>

            {AGENT_CARDS.map(({ Icon, title, description }, i) => (
              <ValueCard
                key={title}
                Icon={Icon}
                title={title}
                description={description}
                delay={0.15 + i * 0.1}
                inView={inView}
              />
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}


