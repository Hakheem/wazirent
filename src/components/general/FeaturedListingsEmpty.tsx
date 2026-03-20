"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Home, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function FeaturedListingsEmpty() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-60px" });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-listings-heading"
      className="py-24"
    >
      <div className="padded mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="flex flex-col sm:flex-row sm:items-end justify-between
                     gap-6 mb-14 border-t border-white/[0.06] pt-12"
        >
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                Featured Listings
              </span>
            </div>
            <h2
              id="featured-listings-heading"
              className="font-serif font-light text-[#F0EDE6] leading-[1.08] max-w-2xl text-3xl md:text-4xl uppercase"
            >
              Homes that resonate with your personal{" "}
              <em className="text-gold-shimmer not-italic">style and needs</em>
            </h2>
          </div>

          <Button variant="outline" className="hidden md:flex" asChild>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 font-sans text-[13px] font-medium
                         text-[#C9A84C] hover:text-[#E2C47A] no-underline
                         transition-colors duration-200 shrink-0 mb-1"
            >
              Browse all listings
              <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </Button>
        </motion.div>

        {/* Empty State */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
          className="flex flex-col items-center justify-center py-16 px-4
                     border border-white/5 rounded-lg bg-[#141414]"
        >
          <div className="w-20 h-20 rounded-full bg-[#1A1A1A] flex items-center justify-center mb-6">
            <Home size={32} style={{ color: "#5A5750" }} />
          </div>
          
          <h3 className="font-serif text-2xl mb-3" style={{ color: "#F0EDE6" }}>
            No featured listings yet
          </h3>
          
          <p className="text-center max-w-md mb-8" style={{ color: "#8A8680" }}>
            Check back soon for premium properties handpicked just for you, or explore our full collection of listings to find your perfect home.
          </p>

          <Button asChild className="bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F] font-medium px-8">
            <Link href="/properties" className="flex items-center gap-2">
              Browse all listings
              <ArrowRight size={16} strokeWidth={2} />
            </Link>
          </Button>

          {/* Subtle agent/owner message */}
          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-sm flex items-center justify-center gap-2" style={{ color: "#5A5750" }}>
              <Sparkles size={14} style={{ color: "#C9A84C" }} />
              Are you an agent or property owner?{" "}
              <Link 
                href="/dashboard/listings" 
                className="hover:underline transition-colors"
                style={{ color: "#C9A84C" }}
              >
                Make your listing featured
              </Link>
            </p>
          </div>
        </motion.div>

        {/* Footer CTA (duplicate but keeping consistent with original structure) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5, ease: EASE_OUT }}
          className="mt-12 flex items-center justify-center"
        >
          <Link
            href="/properties"
            className="inline-flex items-center gap-2.5 px-7 py-3
                       bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                       tracking-[0.04em] rounded-[4px] no-underline
                       hover:bg-[#E2C47A] transition-colors duration-200"
          >
            View all properties
            <ArrowRight size={14} strokeWidth={2.5} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

