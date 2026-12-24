"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import PropertyCard from "@/components/general/PropertyCard";
import type { ListingWithAgent } from "@/actions/listing";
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

interface ExploreListingsGridProps {
  listings: ListingWithAgent[];
}

export default function ExploreListingsGrid({ listings }: ExploreListingsGridProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-60px" });

  const visibleListings = listings.slice(0, 8);
  if (visibleListings.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="explore-listings-heading"
      className="py-16"
    >
      <Container className="mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mb-14 flex flex-col justify-between gap-6 border-t border-white/[0.06] pt-12 sm:flex-row sm:items-end"
        >
          <div>
            <h2
              id="explore-listings-heading"
              className="max-w-2xl font-serif text-3xl font-medium uppercase leading-[1.08] tracking-[-0.02em] text-ink md:text-4xl"
            >
              More active spaces <em className="not-italic">worth exploring</em>
            </h2>
          </div>

          <Link
            href="/properties"
            className="mb-1 inline-flex shrink-0 items-center gap-2 text-sm font-medium text-brand transition-colors duration-200 hover:text-brand-hover"
          >
            Browse all listings
            <ArrowRight size={14} strokeWidth={2} />
          </Link>
        </motion.div>

        {/* 2 cols (max 6) on phone -> 3 cols (max 6) on md -> 4 cols (max 8) on lg+ */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-2 gap-2 md:gap-4 md:grid-cols-3 lg:grid-cols-4"
          role="list"
          aria-label="More active property listings"
        >
          {visibleListings.map((listing, index) => {
            const visibilityClass = index >= 6 ? "hidden lg:block" : "";

            return (
              <motion.div
                key={listing.id}
                variants={cardVariants}
                role="listitem"
                className={visibilityClass}
              >
                <PropertyCard listing={listing} />
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}

