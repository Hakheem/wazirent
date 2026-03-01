"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PropertyCard, { type PropertyCardProps } from "./PropertyCard";


const ALL_LISTINGS: PropertyCardProps[] = [
  {
    id:            "1",
    slug:          "karen-villa-4bed",
    title:         "Luxury 4-Bedroom Villa with Pool",
    location:      "Karen, Nairobi",
    price:         "KES 12.5M",
    priceNote:     "/asking",
    imageSrc:      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80",
    imageAlt:      "Luxury villa with swimming pool in Karen, Nairobi",
    listingType:   "for-sale",
    beds:          4,
    baths:         3,
    sizeSqm:       320,
    agentInitials: "JM",
    agentName:     "James Mwangi · Agent",
    featured:      true,
  },
  {
    id:            "2",
    slug:          "westlands-2bed-apartment",
    title:         "Modern 2-Bedroom Apartment, City Views",
    location:      "Westlands, Nairobi",
    price:         "KES 95K",
    priceNote:     "/month",
    imageSrc:      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    imageAlt:      "Modern apartment interior with large windows and city views in Westlands",
    listingType:   "for-rent",
    beds:          2,
    baths:         2,
    sizeSqm:       98,
    agentInitials: "AN",
    agentName:     "Amina Njoroge · Agent",
    featured:      true,
  },
  {
    id:            "3",
    slug:          "kilimani-studio-airbnb",
    title:         "Fully Furnished Studio — Short Stay",
    location:      "Kilimani, Nairobi",
    price:         "KES 5,500",
    priceNote:     "/night",
    imageSrc:      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    imageAlt:      "Stylishly furnished Airbnb studio apartment in Kilimani",
    listingType:   "airbnb",
    beds:          1,
    baths:         1,
    sizeSqm:       42,
    agentInitials: "PK",
    agentName:     "Peter Kamau · Host",
    featured:      true,
  },
  {
    id:            "4",
    slug:          "thika-road-land",
    title:         "Prime 0.5 Acre Land — Gated Community",
    location:      "Ruiru, Kiambu County",
    price:         "KES 4.8M",
    priceNote:     "/plot",
    imageSrc:      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
    imageAlt:      "Open plot of land in a gated community near Thika Road",
    listingType:   "land-for-sale",
    agentInitials: "SW",
    agentName:     "Samuel Weru · Agent",
    featured:      true,
  },
  {
    id:            "5",
    slug:          "upperhill-commercial-office",
    title:         "Grade-A Office Space, 3rd Floor",
    location:      "Upper Hill, Nairobi",
    price:         "KES 180K",
    priceNote:     "/month",
    imageSrc:      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    imageAlt:      "Modern Grade-A office space on the 3rd floor in Upper Hill Nairobi",
    listingType:   "commercial",
    sizeSqm:       240,
    agentInitials: "RC",
    agentName:     "Rose Chebet · Broker",
    featured:      true,
  },
  {
    id:            "6",
    slug:          "lavington-3bed-lease",
    title:         "Elegant 3-Bedroom Townhouse Lease",
    location:      "Lavington, Nairobi",
    price:         "KES 2.4M",
    priceNote:     "/yr",
    imageSrc:      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
    imageAlt:      "Elegant 3-bedroom townhouse available for annual lease in Lavington",
    listingType:   "lease",
    beds:          3,
    baths:         3,
    sizeSqm:       210,
    agentInitials: "DO",
    agentName:     "Diana Otieno · Agent",
    featured:      true,
  },
  {
    id:            "7",
    slug:          "runda-5bed-mansion",
    title:         "Grand 5-Bedroom Mansion — Runda",
    location:      "Runda, Nairobi",
    price:         "KES 38M",
    priceNote:     "/asking",
    imageSrc:      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    imageAlt:      "Grand 5-bedroom mansion with expansive grounds in Runda, Nairobi",
    listingType:   "for-sale",
    beds:          5,
    baths:         5,
    sizeSqm:       580,
    agentInitials: "BN",
    agentName:     "Brian Ngugi · Broker",
    featured:      true,
  },
  {
    id:            "8",
    slug:          "nyali-beachfront-shortlet",
    title:         "Beachfront 2-Bed — Nyali Mombasa",
    location:      "Nyali, Mombasa",
    price:         "KES 9,500",
    priceNote:     "/night",
    imageSrc:      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    imageAlt:      "Beachfront 2-bedroom apartment for short let in Nyali, Mombasa",
    listingType:   "short-let",
    beds:          2,
    baths:         2,
    sizeSqm:       88,
    agentInitials: "FA",
    agentName:     "Fatuma Ali · Host",
    featured:      true,
  },
  {
    id:            "9",
    slug:          "kisumu-lakeside-land",
    title:         "1 Acre Lakeside Plot — Ready Title",
    location:      "Milimani, Kisumu",
    price:         "KES 6.2M",
    priceNote:     "/acre",
    imageSrc:      "https://images.unsplash.com/photo-1566908829550-e6551b00979b?w=800&q=80",
    imageAlt:      "1-acre lakeside plot with ready title deed in Milimani, Kisumu",
    listingType:   "land-for-sale",
    agentInitials: "CO",
    agentName:     "Collins Odhiambo · Agent",
    featured:      true,
  },
];

const INITIAL_VISIBLE = 6;

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden:  { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function FeaturedListings() {
  const [visible, setVisible] = useState(INITIAL_VISIBLE);
  const sectionRef            = useRef<HTMLElement>(null);
  const inView                = useInView(sectionRef, { once: true, margin: "-60px" });

  const shown   = ALL_LISTINGS.slice(0, visible);
  const hasMore = visible < ALL_LISTINGS.length;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-listings-heading"
      className=" py-24 "
    >
      {/* Structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context":    "https://schema.org",
            "@type":       "ItemList",
            "name":        "Featured Property Listings — WaziRent",
            "description": "Verified properties for sale, rent, and lease across Kenya and East Africa.",
            "url":         "https://wazirent.com/properties",
            "numberOfItems": ALL_LISTINGS.length,
            "itemListElement": ALL_LISTINGS.map((l, i) => ({
              "@type":    "ListItem",
              "position": i + 1,
              "name":     l.title,
              "url":      `https://wazirent.com/properties/${l.slug}`,
            })),
          }),
        }}
      />

      <div className="padded mx-auto">

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="flex flex-col sm:flex-row sm:items-end justify-between
                     gap-6 mb-14 border-t border-white/6 pt-12"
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
         className="font-serif font-light text-[#F0EDE6] leading-[1.08] max-w-2xl text-3xl  md:text-3xl uppercase "
            >
              Homes that resonate with your personal{' '} 
              <em className="text-gold-shimmer not-italic">style and needs</em>
            </h2>
          </div>

<Button variant='outline' className='hidden md:flex' asChild >
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 font-sans text-[13px] font-medium
                       text-[#C9A84C] hover:text-[#E2C47A] no-underline
                       transition-colors duration-200 shrink-0 mb-1"
          >
            Browse all listings
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
          </Button>
        </motion.div>

        {/* ── Cards grid ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          role="list"
          aria-label="Featured property listings"
        >
          {shown.map((listing) => (
            <motion.div
              key={listing.id}
              variants={cardVariants}
              role="listitem"
            >
              <PropertyCard {...listing} />
            </motion.div>
          ))}
        </motion.div>

        {/* ── Footer actions ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5, ease: EASE_OUT }}
          className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          {/* View all — always visible, takes to full listings page */}
          <Link
            href="/properties"
            className="inline-flex items-center gap-2.5 px-7 py-3
                       bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                       tracking-[0.04em] rounded-[4px] no-underline
                       hover:bg-[#E2C47A] transition-colors duration-200"
          >
            View all properties
            <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

