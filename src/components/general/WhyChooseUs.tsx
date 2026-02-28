"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { UserCheck, Building2, Zap, Trophy } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const FEATURES = [
  {
    Icon: UserCheck,
    title: "Agents You Can Actually Trust",
    description:
      "Every agent on WaziRent is ID-verified and reviewed by real clients. No cold calls, no bait-and-switch — just honest professionals who know the real-estate market inside out and have your best interests at heart.",
  },
  {
    Icon: Building2,
    title: "Listings Worth Your Time",
    description:
      "We don't flood you with noise. Every property goes through an approval process before it goes live — accurate photos, real prices, up-to-date availability. Find what you're actually looking for, faster.",
  },
  {
    Icon: Zap,
    title: "One Click to the Right Agent",
    description:
      "See a property you love? Express your interest in seconds and the agent receives your lead directly. No middlemen, no delays. Most clients hear back within the hour.",
  },
  {
    Icon: Trophy,
    title: "Hundreds Have Found Homes Here",
    description:
      "From moving out in Umoja, to first apartments in Kilimani to family homes in Karen and investment land in Kisumu, over 1,400 successful connections made and counting. Your property story starts here.",
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="why-choose-us-heading"
      className="py-24 overflow-hidden"
    >
      <div className="padded mx-auto">
        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-20"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-[#C9A84C]" />
            <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
              Why Choose Us
            </span>
          </div>

          <h2
            id="why-choose-us-heading"
            className="font-serif font-light text-[#F0EDE6] leading-[1.08] text-3xl md:text-4xl lg:text-right uppercase max-w-3xl"
          >
            The smarter way to{" "}
            <em className="text-gold-shimmer not-italic">
              {" "}
              find,
              <br className='hidden md:block ' />
              buy, or rent
            </em>{" "}
            property in East Africa
          </h2>
        </motion.div>

        {/* ── Content grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left: Overlapping images */}
          <div className="relative h-[460px] lg:h-[540px]">
            {/* Decorative arrow */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              className="absolute top-5 right-4 z-[3] hidden lg:block"
            >
              <Image
                src="/arrow.svg"
                alt="Decorative arrow pointing to features"
                width={150}
                height={300}
                className="w-[150px] h-[300px] opacity-40 object-contain"
              />
            </motion.div>

            {/* Primary image with AspectRatio */}
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE_OUT }}
              className="absolute top-0 left-0 w-[75%] rounded-[4px] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.55)] z-[1]"
            >
              <AspectRatio ratio={5 / 4}>
                <Image
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80"
                  alt="Modern property interior"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[#0F0F0F]/20" />
              </AspectRatio>
            </motion.div>

            {/* Secondary image with AspectRatio */}
            <motion.div
              initial={{ opacity: 0, y: 48 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT }}
              className="absolute bottom-12 md:bottom-0 lg:bottom-0 right-0 w-[65%] rounded-md overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)] z-[2] border border-[rgba(201,168,76,0.12)]"
            >
              <AspectRatio ratio={5 / 4}>
                <Image
                  src="/consultaton.avif"
                  alt="Agent consulting client"
                  fill
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-[#0F0F0F]/20" />
              </AspectRatio>
            </motion.div>

            {/* Geometric accent lines */}
            <svg
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="absolute -bottom-6 -left-6 w-[100px] h-[100px] opacity-[0.07]"
            >
              <rect
                x="4"
                y="4"
                width="112"
                height="112"
                stroke="#C9A84C"
                strokeWidth="0.9"
              />
              <rect
                x="16"
                y="16"
                width="88"
                height="88"
                stroke="#C9A84C"
                strokeWidth="0.6"
              />
              <line
                x1="4"
                y1="4"
                x2="16"
                y2="16"
                stroke="#C9A84C"
                strokeWidth="0.6"
              />
              <line
                x1="116"
                y1="4"
                x2="104"
                y2="16"
                stroke="#C9A84C"
                strokeWidth="0.6"
              />
              <line
                x1="4"
                y1="116"
                x2="16"
                y2="104"
                stroke="#C9A84C"
                strokeWidth="0.6"
              />
              <line
                x1="116"
                y1="116"
                x2="104"
                y2="104"
                stroke="#C9A84C"
                strokeWidth="0.6"
              />
            </svg>
          </div>

          {/* Right: Feature list */}
          <div className="relative space-y-8">
            <div
              aria-hidden="true"
              className="absolute left-[27px] top-2 bottom-12 w-px bg-white/5 hidden md:block"
            />

            {FEATURES.map(({ Icon, title, description }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, x: 24 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{
                  duration: 0.55,
                  delay: 0.1 + idx * 0.1,
                  ease: EASE_OUT,
                }}
                className="relative z-[1] flex gap-6 group"
              >
                <div
                  className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)] text-[#C9A84C] transition-all duration-300 group-hover:bg-[rgba(201,168,76,0.18)] group-hover:border-[rgba(201,168,76,0.4)] group-hover:shadow-[0_0_24px_rgba(201,168,76,0.2)]"
                  aria-hidden="true"
                >
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                <div className="pt-1">
                  <h3 className="font-sans text-base font-semibold h-text mb-2 tracking-tight">
                    {title}
                  </h3>
                  <p className="font-sans text-[14px] font-light p-text leading-[1.75] max-w-sm">
                    {description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

