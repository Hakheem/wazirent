"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PropertyCard from "@/components/general/PropertyCard";
import { ListingWithAgent } from "@/actions/listing";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden:  { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

interface FeaturedListingsGridProps {
  listings: ListingWithAgent[];
}

export default function FeaturedListingsGrid({ listings }: FeaturedListingsGridProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView     = useInView(sectionRef, { once: true, margin: "-60px" });

  if (listings.length === 0) return null;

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
              className="font-serif font-light text-[#F0EDE6] leading-[1.08] max-w-2xl text-3xl md:text-3xl uppercase"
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

        {/* Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          role="list"
          aria-label="Featured property listings"
        >
          {listings.map((listing) => (
            <motion.div key={listing.id} variants={cardVariants} role="listitem">
              <PropertyCard listing={listing} />
            </motion.div>
          ))}
        </motion.div>

        {/* Footer CTA */}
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

