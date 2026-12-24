"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  MotionConfig,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, Building2, MapPin, Users } from "lucide-react";
import Container from "../layout/Container";

export interface SiteStats {
  totalListings?: number;
  activeListings?: number;
  featuredListings?: number;
  agents?: number;
  citiesCount?: number;
}

interface WhatWeDoProps {
  stats?: SiteStats;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HEADLINE = [
  { text: "Helping", className: "" },
  { text: "you", className: "" },
  { text: "find", className: "" },
  { text: "a", className: "font-semibold" },
  { text: "home", className: "font-semibold" },
  { text: "that", className: "text-ink-muted" },
  { text: "elevates", className: "text-ink-muted" },
  { text: "your", className: "text-ink-muted" },
  { text: "life", className: "text-ink-muted" },
];

const headlineVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
};

const wordVariants: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 0.65, ease: EASE_OUT } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: EASE_OUT },
  }),
};

const frameVariants: Variants = {
  hidden: { opacity: 0, clipPath: "inset(10% 10% 10% 10% round 1rem)" },
  show: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 1rem)",
    transition: { duration: 0.9, ease: EASE_OUT },
  },
};

const photoVariants: Variants = {
  hidden: { scale: 1.15 },
  show: { scale: 1, transition: { duration: 1.3, ease: EASE_OUT } },
};

/** 1240 -> "1.2k", 45 -> "45" */
function formatStat(value: number | undefined, fallback: string): string {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    return fallback;
  }
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  })
    .format(value)
    .toLowerCase();
}

/** Counts up to a formatted stat such as "763", "1.2k" or "65+". */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!inView || reduceMotion || !match) return;

    const [, number, suffix] = match;
    const decimals = number.split(".")[1]?.length ?? 0;
    const controls = animate(0, Number(number), {
      duration: 1.4,
      ease: EASE_OUT,
      onUpdate: (latest) => setDisplay(latest.toFixed(decimals) + suffix),
      onComplete: () => setDisplay(null),
    });

    return () => {
      controls.stop();
      setDisplay(null);
    };
  }, [inView, reduceMotion, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display ?? value}
    </span>
  );
}

/** Entrance pop on the outer layer, finite vertical float on the inner one. */
function Floating({
  children,
  className = "",
  delay = 0,
  drift = 5,
  bounces,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  drift?: number;
  bounces?: number;
}) {
  const reduceMotion = useReducedMotion();
  const [repeatCount] = useState(() => {
    if (typeof bounces === "number") return Math.max(0, bounces - 1);
    return Math.floor(Math.random() * 3) + 2;
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ type: "spring", stiffness: 220, damping: 20, delay }}
      className={className}
    >
      <motion.div
        initial={{ y: 0 }}
        whileInView={reduceMotion ? { y: 0 } : { y: [0, -drift, 0] }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{
          duration: 1.6 + delay * 0.5,
          delay: delay + 0.35,
          repeat: repeatCount,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function StatChip({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-surface/90 py-2 pl-2 pr-4 shadow-card backdrop-blur-md">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sunken text-brand">
        {icon}
      </span>
      <span className="font-sans text-xs font-medium text-ink-muted">
        <span className="mr-1 text-base font-semibold text-ink">
          <CountUp value={value} />
        </span>
        {label}
      </span>
    </div>
  );
}

const WhatWeDo = ({ stats }: WhatWeDoProps) => {
  const totalCount = formatStat(stats?.totalListings, "89");
  const activeCount = formatStat(stats?.activeListings, "763");
  const citiesCount = formatStat(stats?.citiesCount, "16");
  const agentsCount = formatStat(stats?.agents, "65+");
  const featuredCount = formatStat(stats?.featuredListings, "26");

  const [cardBounces] = useState(() => {
    const pool = [3, 4, 5, 3, 4, 5];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return {
      featured: pool[0],
      total: pool[1],
      active: pool[2],
      cities: pool[3],
      agents: pool[4],
    };
  });

  const imageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [-18, 18],
  );

  return (
    <MotionConfig reducedMotion="user">
      <section className="w-full overflow-x-clip py-20 lg:py-28">
        <Container className="mx-auto">
          {/* Left-aligned Header */}
          <div className="border-t border-line pt-12">
            <div className="mb-12 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-px w-8 bg-brand" />
                  <span className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-brand">
                    What We Do
                  </span>
                </div>

                <motion.h2
                  variants={headlineVariants}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.6 }}
                  className="font-serif leading-[1.08] text-3xl md:text-4xl uppercase tracking-[-0.02em] text-ink"
                >
                  {HEADLINE.map((word, i) => (
                    <span key={i}>
                      <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                        <motion.span
                          variants={wordVariants}
                          className={`inline-block ${word.className}`}
                        >
                          {word.text}
                        </motion.span>
                      </span>{" "}
                    </span>
                  ))}
                </motion.h2>
              </div>

              <motion.p
                variants={fadeUp}
                custom={0.15}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.6 }}
                className="max-w-sm font-sans text-sm leading-relaxed text-ink-muted lg:text-right"
              >
                Verified listings, direct agent access, and clear guidance—all
                built to make finding property across Kenya effortless.
              </motion.p>
            </div>
          </div>

          {/* Balanced 3-column layout: left copy, central focal photo, right copy */}
          <div className="relative grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-8">
            {/* Left column */}
            <div className="relative flex flex-col justify-end gap-8 lg:col-span-4 lg:min-h-[460px] lg:py-4">
              {/* Featured Listings card — absolute so you can position freely */}
              <Floating
                delay={0.15}
                bounces={cardBounces.featured}
                className="z-20 lg:absolute lg:left-[25%] lg:top-28"
              >
                <div className="flex w-fit flex-col items-start rounded-2xl border border-line bg-surface px-5 py-5 shadow-card">
                  <div className="text-4xl font-medium leading-none text-ink">
                    <CountUp value={featuredCount} />
                  </div>
                  <p className="mt-2 font-sans text-xs font-medium leading-snug text-ink-soft">
                    Featured Listings
                  </p>
                </div>
              </Floating>

              {/* Total listings chip — absolute so you can position freely */}
              <Floating
                delay={0.3}
                drift={4}
                bounces={cardBounces.total}
                className="z-20 lg:absolute lg:right-[32%] lg:top-8"
              >
                <StatChip
                  icon={<Building2 size={15} />}
                  value={totalCount}
                  label="listings"
                />
              </Floating>

              <motion.div
                variants={fadeUp}
                custom={0.15}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                className="border-l border-line pl-5"
              >
                <h3 className="font-serif text-2xl font-medium leading-tight text-ink">
                  Personalized
                  <br />
                  Property Matches
                </h3>
                <p className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-ink-muted">
                  We listen to your needs and connect you with verified homes and
                  plots that truly fit your lifestyle and budget.
                </p>
              </motion.div>
            </div>

            {/* Center: focal image with absolute floating cards */}
            <motion.div
              ref={imageRef}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              className="relative mx-auto w-full lg:col-span-4"
            >
              <div className="h-full rounded-[1rem] shadow-lift">
                <motion.div
                  variants={frameVariants}
                  className="relative aspect-[4/4.4] h-full w-full overflow-hidden rounded-[1rem] border border-line bg-sunken lg:aspect-auto lg:min-h-[460px]"
                >
                  <motion.div
                    style={{ y: parallaxY }}
                    variants={photoVariants}
                    className="absolute inset-x-0 -inset-y-5"
                  >
                    <Image
                      src="/aparto.jpg"
                      alt="Modern residential property listed on WaziRent"
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-cover object-center transition-transform duration-700 hover:scale-105"
                    />
                  </motion.div>
                </motion.div>
              </div>

              {/* Live count — absolute to the center image */}
              <Floating
                delay={0.5}
                drift={4}
                bounces={cardBounces.active}
                className="absolute left-4 top-4 z-20"
              >
                <div className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-surface/90 px-4 py-2 shadow-pop backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
                  </span>
                  <span className="font-sans text-xs font-medium text-ink-muted">
                    <span className="mr-1 text-base font-semibold text-ink">
                      <CountUp value={activeCount} />
                    </span>
                    active now
                  </span>
                </div>
              </Floating>

              {/* CTA card — absolute to the center image */}
              <motion.div
                variants={fadeUp}
                custom={0.45}
                className="absolute bottom-4 -right-4 z-20"
              >
                <Link
                  href="/properties"
                  className="group flex w-[164px] flex-col justify-between rounded-2xl bg-gold p-4 text-white shadow-pop transition duration-300 hover:-translate-y-1 hover:bg-brand-hover"
                >
                  <p className="font-serif text-lg lg:text-xl font-medium leading-[1.25] text-gray-50">
                    Real Estate,
                    <br />
                    Made{" "}
                    <span className="font-semibold text-white">
                      Remarkably Simple.
                    </span>
                  </p>
                  <div className="mt-3 flex justify-end">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink transition-transform duration-300 group-hover:rotate-45">
                      <ArrowUpRight size={16} strokeWidth={2.2} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            </motion.div>

            {/* Right column */}
            <div className="relative flex flex-col justify-end gap-8 lg:col-span-4 lg:min-h-[460px] lg:py-4">
              {/* Cities chip — absolute so you can position freely */}
              <Floating
                delay={0.35}
                bounces={cardBounces.cities}
                className="z-20 lg:absolute lg:left-0 lg:top-0"
              >
                <StatChip
                  icon={<MapPin size={15} />}
                  value={citiesCount}
                  label="cities & areas"
                />
              </Floating>

              {/* Agents chip — absolute so you can position freely */}
              <Floating
                delay={0.5}
                drift={4}
                bounces={cardBounces.agents}
                className="z-20 lg:absolute lg:right-0 lg:top-28"
              >
                <StatChip
                  icon={<Users size={15} />}
                  value={agentsCount}
                  label="trusted agents"
                />
              </Floating>

              <motion.div
                variants={fadeUp}
                custom={0.2}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                className="border-l border-line pl-16"
              >
                <h3 className="font-serif text-2xl font-medium leading-tight text-ink">
                  Expert Guidance
                  <br />
                  at Every Step
                </h3>
                <p className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-ink-muted">
                  From your first search to your final offer, our trusted agents
                  and owners are here to make every step simple.
                </p>
              </motion.div>
            </div>
          </div>
        </Container>
      </section>
    </MotionConfig>
  );
};

export default WhatWeDo;

