"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import Container from "../layout/Container";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function CTASection() {
  const ref    = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    
    
    <section
      ref={ref}
      aria-label="Find your next property"
      className=" py-16 lg:py-24"
    >
    <Container className=" mx-auto">

        {/* ── Card with image background ── */}
        <div className="relative rounded-xl overflow-hidden min-h-[480px] lg:min-h-[520px]
                        flex items-center">

          {/* Background image */}
          <Image
            src="/hero_1.webp"
            alt=""
            fill
            className="object-cover object-center "
            sizes="100vw"
            aria-hidden="true"
          />

          {/* Dark overlay — layered for depth */}
          <div className="absolute inset-0 bg-[#0A0804]/70" />
          {/* Left-heavy gradient so text reads cleanly */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(10,8,4,0.82) 0%, rgba(10,8,4,0.55) 30%, rgba(10,8,4,0.25) 60%)",
            }}
          />
          {/* Bottom fade */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(10,8,4,0.6) 0%, transparent 50%)",
            }}
          />

          {/* Geometric accent — top right */}
          <svg
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
            className="absolute top-8 right-8 w-[160px] h-[160px] opacity-[0.08]"
          >
            <rect x="8"  y="8"  width="184" height="184" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="28" y="28" width="144" height="144" stroke="#C9A84C" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="55"  stroke="#C9A84C" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="30"  stroke="#C9A84C" strokeWidth="0.5" />
            <line x1="8"   y1="8"   x2="28"  y2="28"  stroke="#C9A84C" strokeWidth="0.5" />
            <line x1="192" y1="8"   x2="172" y2="28"  stroke="#C9A84C" strokeWidth="0.5" />
            <line x1="8"   y1="192" x2="28"  y2="172" stroke="#C9A84C" strokeWidth="0.5" />
            <line x1="192" y1="192" x2="172" y2="172" stroke="#C9A84C" strokeWidth="0.5" />
          </svg>

          {/* Content */}
          <div className="relative z-[1]  py-16 lg:py-20 w-full">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, ease: EASE }}
              className="max-w-2xl pl-6 lg:pl-12"
            >
              {/* Eyebrow */}
              <div className="flex items-center gap-3 mb-6">
                <span className="w-8 h-px bg-[#C9A84C]" />
                <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                  Find Your Home
                </span>
              </div>

              {/* Headline */}
       <h2 className="font-serif font-light text-[#F0EDE6] leading-[1.08]
                         text-3xl md:text-4xl lg:text-5xl mb-8 uppercase">

                Your happy home<br />
                is one search{" "}
                <em className="text-gold-shimmer not-italic">away</em>
              </h2>

              {/* Subtext */}
              <p className="font-sans text-[15px] font-light text-[#8A8680]
                            leading-[1.8] max-w-lg mb-10">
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
                             bg-transparent text-[#F0EDE6] font-sans text-[13px]
                             font-medium tracking-[0.04em] rounded-[4px] no-underline
                             border border-white/[0.2]
                             hover:border-[rgba(201,168,76,0.45)] hover:text-[#C9A84C]
                             transition-all duration-200"
                >
                  Find an Agent
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>

        </div>
      </Container>
    </section>
  );
}

