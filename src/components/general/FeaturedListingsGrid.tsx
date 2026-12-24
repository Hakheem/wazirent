"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import PropertyCard from "@/components/general/PropertyCard";
import { ListingWithAgent } from "@/actions/listing";
import Container from "../layout/Container";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

interface FeaturedListingsGridProps {
  listings: ListingWithAgent[];
}

export default function FeaturedListingsGrid({
  listings,
}: FeaturedListingsGridProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-60px" });

  const visibleListings = listings.slice(0, 4);
  if (visibleListings.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-listings-heading"
      className="py-24"
    >
      <Container className="mx-auto">
        <div>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="mb-14 flex flex-col justify-between gap-6 border-t border-white/[0.06] pt-12 sm:flex-row sm:items-end"
          >
            <div>
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
                  Featured Listings
                </span>
              </div>
              <h2
                id="featured-listings-heading"
                className="max-w-2xl font-serif text-3xl font-medium uppercase leading-[1.08] tracking-[-0.02em] text-ink md:text-4xl"
              >
                Homes that resonate with your personal{" "}
                <em className="not-italic">style and needs</em>
              </h2>
            </div>
          </motion.div>

          {/* Cards — capped at 4 */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            className="grid grid-cols-2 gap-2 md:gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            role="list"
            aria-label="Featured property listings"
          >
            {visibleListings.map((listing) => (
              <motion.div key={listing.id} variants={cardVariants} role="listitem">
                <PropertyCard listing={listing} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}


