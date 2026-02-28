"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Play, Star, Quote } from "lucide-react";
import { Merriweather } from "next/font/google";

// ─── Font Configuration ───────────────────────────────────────────────────────
const playfair = Merriweather({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

// ─── Types & Data ─────────────────────────────────────────────────────────────

interface TextTestimonial {
  kind:     "text";
  name:     string;
  role:     string;
  location: string;
  avatar:   string;
  rating:   number;
  quote:    string;
  property: string;
}

interface VideoTestimonial {
  kind:       "video";
  name:       string;
  role:       string;
  location:   string;
  thumbnail:  string;
  videoUrl:   string; // replace with real video URLs
  duration:   string;
  quote:      string; // short pull-quote shown on the card
}

type Testimonial = TextTestimonial | VideoTestimonial;

const TESTIMONIALS: Testimonial[] = [
  // Large video — top left
  {
    kind:      "video",
    name:      "Amara Osei",
    role:      "First-time Homebuyer",
    location:  "Karen, Nairobi",
    thumbnail: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=85",
    videoUrl:  "#",
    duration:  "1:42",
    quote:     "WaziRent made buying my first home feel genuinely possible. I found my Karen villa in under two weeks.",
  },
  // Text — top center
  {
    kind:     "text",
    name:     "James Mwangi",
    role:     "Property Investor",
    location: "Westlands, Nairobi",
    avatar:   "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    rating:   5,
    quote:    "I've used every property platform in Nairobi. WaziRent is the only one where every listing I enquired about was real, available, and priced accurately. The agent was professional and I closed in 3 weeks.",
    property: "3-Bed Apartment · Westlands",
  },
  // Text — top right
  {
    kind:     "text",
    name:     "Fatuma Ali",
    role:     "Airbnb Host",
    location: "Nyali, Mombasa",
    avatar:   "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    rating:   5,
    quote:    "I listed my Nyali beachfront as a short let and had my first enquiry within 4 hours. The platform is clean, professional, and my guests trust it.",
    property: "Beachfront 2-Bed · Nyali",
  },
  // Video — bottom left (smaller)
  {
    kind:      "video",
    name:      "Brian Ngugi",
    role:      "Real Estate Agent",
    location:  "Runda, Nairobi",
    thumbnail: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=700&q=85",
    videoUrl:  "#",
    duration:  "2:05",
    quote:     "My listing reach doubled after joining WaziRent. I close more deals with less chasing.",
  },
  // Text — bottom center
  {
    kind:     "text",
    name:     "Diana Otieno",
    role:     "Renter",
    location: "Kilimani, Nairobi",
    avatar:   "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80",
    rating:   5,
    quote:    "I relocated from London and needed a furnished apartment fast. WaziRent had the best selection and I was speaking to a real, verified agent within minutes of signing up.",
    property: "Studio Apartment · Kilimani",
  },
  // Text — bottom right (wide)
  {
    kind:     "text",
    name:     "Collins Odhiambo",
    role:     "Land Buyer",
    location: "Milimani, Kisumu",
    avatar:   "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80",
    rating:   5,
    quote:    "Found a lakeside plot with a ready title deed in Kisumu within days. The agent guided me through the whole legal process. Couldn't have done it without this platform.",
    property: "1 Acre Plot · Kisumu",
  },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ─── Star rating ──────────────────────────────────────────────────────────────

function Stars({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          aria-hidden="true"
          className={i < count ? "text-[#C9A84C]" : "text-white/10"}
          fill={i < count ? "#C9A84C" : "none"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

// ─── Video card ───────────────────────────────────────────────────────────────

function VideoCard({
  t,
  className = "",
  large = false,
}: {
  t: VideoTestimonial;
  className?: string;
  large?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-[8px] group cursor-pointer ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      aria-label={`Play video testimonial from ${t.name}`}
      tabIndex={0}
    >
      {/* Thumbnail */}
      <Image
        src={t.thumbnail}
        alt={`${t.name} — ${t.location}`}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        sizes="(max-width: 768px) 100vw, 50vw"
      />

      {/* Base dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0804]/90 via-[#0A0804]/30 to-transparent" />

      {/* Hover overlay — slightly lighter to make play button pop */}
      <div
        className="absolute inset-0 bg-[#0A0804]/20 transition-opacity duration-300"
        style={{ opacity: hovered ? 1 : 0 }}
      />

      {/* Play button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{ scale: hovered ? 1.1 : 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="w-14 h-14 rounded-full flex items-center justify-center
                     bg-[#C9A84C] shadow-[0_0_40px_rgba(201,168,76,0.4)]"
        >
          <Play size={20} fill="#0F0F0F" stroke="none" aria-hidden="true" />
        </motion.div>
      </div>

      {/* Duration badge */}
      <div className="absolute top-4 right-4 bg-[rgba(10,8,4,0.7)] backdrop-blur-sm
                      font-sans text-[11px] text-[#8A8680] px-2.5 py-1 rounded-[3px]">
        {t.duration}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-5 lg:p-6">
        {/* Pull quote */}
        {large && (
          <p className="font-serif text-[18px] font-light text-[#F0EDE6] leading-[1.5]
                        mb-4 italic max-w-sm">
            &ldquo;{t.quote}&rdquo;
          </p>
        )}
        <div className="flex items-center gap-3">
          <div>
            <div className="font-sans text-[13px] font-semibold text-[#F0EDE6] leading-none mb-0.5">
              {t.name}
            </div>
            <div className="font-sans text-[11px] text-[#8A8680]">
              {t.role} · {t.location}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Text card ────────────────────────────────────────────────────────────────

function TextCard({
  t,
  className = "",
  delay = 0,
  inView,
}: {
  t: TextTestimonial;
  className?: string;
  delay?: number;
  inView: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className={`wr-bg-card border border-white/[0.07] rounded-[8px] p-6 lg:p-7
                  flex flex-col justify-between group
                  hover:border-[rgba(201,168,76,0.2)] transition-colors duration-300
                  ${className}`}
    >
      {/* Top: rating + quote icon */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <Stars count={t.rating} />
          <Quote
            size={20}
            className="text-[#C9A84C] opacity-30 group-hover:opacity-60 transition-opacity duration-300"
            aria-hidden="true"
          />
        </div>

        {/* Quote */}
        <blockquote>
          <p className="font-serif text-[16px] font-light text-[#D8D4CC] leading-[1.65] italic">
            &ldquo;{t.quote}&rdquo;
          </p>
        </blockquote>
      </div>

      {/* Bottom: avatar + name + property */}
      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-white/[0.05]">
        <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0
                        border border-[rgba(201,168,76,0.2)]">
          <Image
            src={t.avatar}
            alt={t.name}
            fill
            className="object-cover object-top"
            sizes="36px"
          />
        </div>
        <div>
          <div className="font-sans text-[13px] font-semibold text-[#E8E4DC] leading-none mb-0.5">
            {t.name}
          </div>
          <div className="font-sans text-[11px] text-[#5A5750]">
            {t.role} · {t.location}
          </div>
        </div>
        <div className="ml-auto">
          <span className="font-sans text-[10px] tracking-[0.08em] text-[#5A5750]
                           bg-white/[0.04] border border-white/[0.06]
                           px-2 py-1 rounded-[2px] whitespace-nowrap">
            {t.property}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function TestimonialsSection() {
  const ref    = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const video1 = TESTIMONIALS[0] as VideoTestimonial;
  const text1  = TESTIMONIALS[1] as TextTestimonial;
  const text2  = TESTIMONIALS[2] as TextTestimonial;
  const video2 = TESTIMONIALS[3] as VideoTestimonial;
  const text3  = TESTIMONIALS[4] as TextTestimonial;
  const text4  = TESTIMONIALS[5] as TextTestimonial;

  return (
    <section
      ref={ref}
      aria-labelledby="testimonials-heading"
      className="py-24 overflow-hidden"
    >
      <div className="padded mx-auto">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between
                     gap-6 mb-12 border-t border-white/[0.06] pt-12"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
               Don't Just hear from us
              </span>
            </div>
            <h2
              id="testimonials-heading"
               className="font-serif font-light text-[#F0EDE6] leading-[1.08]
                         text-3xl md:text-4xl lg:text-[46px] max-w-2xl mx-auto uppercase" 
            >
              Hear from people who<br />
              <em className="text-gold-shimmer not-italic">found home here</em>
            </h2>
          </div>

          {/* Aggregate rating */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
            className="flex flex-col items-start sm:items-end gap-1 shrink-0 mb-1"
          >
            <div className="flex items-center gap-2">
              <span className={`${playfair.className}  text-4xl font-medium text-[#F0EDE6] leading-none`}>
                4.9
              </span>
              <div className="flex flex-col gap-1">
                <Stars count={5} />
                <span className="font-sans text-[11px] p-text">
                  from 700+ reviews
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Bento grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 auto-rows-auto">

          {/* Row 1 */}

          {/* Large video — spans 5 cols, 2 rows tall */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.05, ease: EASE }}
            className="lg:col-span-5 lg:row-span-2 min-h-[320px] lg:min-h-[480px]"
          >
            <VideoCard t={video1} className="h-full" large />
          </motion.div>

          {/* Text — spans 4 cols */}
          <div className="lg:col-span-4">
            <TextCard t={text1} delay={0.12} inView={inView} className="h-full" />
          </div>

          {/* Text — spans 3 cols */}
          <div className="lg:col-span-3">
            <TextCard t={text2} delay={0.18} inView={inView} className="h-full" />
          </div>

          {/* Row 2 */}

          {/* Small video — spans 3 cols */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
            className="lg:col-span-3 min-h-[220px]"
          >
            <VideoCard t={video2} className="h-full" />
          </motion.div>

          {/* Text — spans 4 cols */}
          <div className="lg:col-span-4">
            <TextCard t={text3} delay={0.28} inView={inView} className="h-full" />
          </div>

          {/* Row 3 — full width text */}

          {/* Text wide — spans 7 cols */}
          <div className="lg:col-span-7">
            <TextCard t={text4} delay={0.32} inView={inView} className="h-full" />
          </div>

          {/* Stats chip — spans 5 cols */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.38, ease: EASE }}
            className="lg:col-span-5 wr-bg-card border border-white/[0.07] rounded-[8px]
                       p-6 lg:p-8 flex flex-col justify-between
                       hover:border-[rgba(201,168,76,0.2)] transition-colors duration-300"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="w-6 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[10px] font-medium tracking-[0.2em] uppercase text-[#C9A84C]">
                By the Numbers
              </span>
            </div>
            <div className="grid grid-cols-3 gap-6">
              {[
                { value: "98%", label: "Client satisfaction rate" },
                { value: "11K+", label: "Verified reviews left" },
                { value: "4.9",  label: "Average star rating" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div className={`${playfair.className} text-[32px] font-medium text-[#C9A84C] leading-none mb-1.5`}>
                    {value}
                  </div>
                  <div className="font-sans text-[11px] text-[#5A5750] leading-snug">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

