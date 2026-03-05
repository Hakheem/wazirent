"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { BedDouble, Bath, Maximize2, MapPin, Heart, Sparkles, ArrowRight } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { Merriweather } from "next/font/google";

// ─── Font Configuration ───────────────────────────────────────────────────────
const playfair = Merriweather({ 
  subsets: ["latin"], 
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type ListingType =
  | "for-sale"
  | "for-rent"
  | "airbnb"
  | "land-for-sale"
  | "lease"
  | "commercial"
  | "short-let";

export interface PropertyCardProps {
  id: string;
  slug: string;
  title: string;
  location: string;
  price: string;
  priceNote?: string;
  imageSrc: string;
  imageAlt: string;
  listingType: ListingType;
  beds?: number;
  baths?: number;
  sizeSqm?: number;
  agentInitials: string;
  agentName: string;
  featured?: boolean;
  isNew?: boolean;
  isVerified?: boolean;
}

// ─── Badge Config ─────────────────────────────────────────────────────────────
const BADGE_LABEL: Record<ListingType, string> = {
  "for-sale": "For Sale",
  "for-rent": "For Rent",
  airbnb: "Airbnb",
  "land-for-sale": "Land",
  lease: "Lease",
  commercial: "Commercial",
  "short-let": "Short Let",
};

export default function PropertyCard({
  slug,
  title,
  location,
  price,
  priceNote = "/asking",
  imageSrc,
  imageAlt,
  listingType,
  beds,
  baths,
  sizeSqm,
  agentInitials,
  agentName,
  featured = false,
  isNew = false,
  isVerified = true,
}: PropertyCardProps) {
  
  const [isLiked, setIsLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); 
    setIsLiked(!isLiked);
  };

  const cardContent = (
    <div
      className="group relative bg-linear-to-b from-[#1E1E1E] to-[#1A1A1A] 
                 border border-white/5 rounded-md overflow-hidden no-underline 
                 transition-all duration-500 hover:border-gold/30 
                 hover:shadow-[0_15px_20px_-12px_rgba(201,168,76,0.25)]
                 focus-visible:ring-2 focus-visible:ring-gold"
    >
      {/* Subtle Gold Accent Line - Top */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-linear-to-r from-transparent via-gold/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Media Container */}
      <div className="relative overflow-hidden">
        <AspectRatio ratio={4 / 3}>
          {/* Image with loading state */}
          {!imageLoaded && (
            <Skeleton className="absolute inset-0 bg-[#2A2A2A] animate-pulse" />
          )}
          
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-all duration-300 
                       group-hover:scale-103 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImageLoaded(true)}
          />
          
          {/* Multi-layer linear Overlay */}
          <div className="absolute inset-0 bg-linear-to-t from-[#0F0F0F] via-transparent to-black/30" />
          <div className="absolute inset-0 bg-linear-to-r from-black/40 via-transparent to-black/20 
                          opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
        </AspectRatio>

        {/* Badge Container */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-2">
          {/* Listing Type Badge */}
          <span className="bg-gold/90 backdrop-blur-md text-charcoal font-sans text-[9px] font-bold 
                         uppercase tracking-[0.15em] px-3 py-1.5 rounded-md shadow-xl">
            {BADGE_LABEL[listingType]}
          </span>

          {/* New Badge */}
          {isNew && (
            <span className="bg-gold/90 backdrop-blur-md text-charcoal font-sans 
                           text-[9px] font-bold uppercase tracking-[0.15em] 
                           px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1">
              <Sparkles size={10} />
              New
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <motion.button
          type="button"
          onClick={handleWishlist}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full 
                     bg-[#1E1E1E]/40 backdrop-blur-md border border-white/10 
                     flex items-center justify-center text-white/70 
                     hover:text-gold hover:bg-black/40 transition-all duration-300
                     group/heart"
        >
          <Heart 
            size={16} 
            strokeWidth={isLiked ? 2 : 1.8}
            className={`transition-all duration-300 ${
              isLiked 
                ? 'fill-gold text-gold scale-110' 
                : 'text-white/70 group-hover/heart:text-gold'
            }`}
          />
        </motion.button>

      </div>

      {/* Content Body */}
      <Link href={`/properties/${slug}`} className="block no-underline">
        <div className="p-5 space-y-4">
          <div>
            {/* Price Section with Gold Shimmer */}
            <div className="flex items-baseline gap-1.5 mb-1.5">
              <span className={`${playfair.className} h-text text-xl font-bold text-gold-shimmer leading-none`}>
                {price}
              </span>
              {priceNote && (
                <span className="font-sans p-text text-[10px] font-light text-[#5A5750] uppercase tracking-wider">
                  {priceNote}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className=" text-lg  font-semibold text-[#F0EDE6] 
                           group-hover:text-gold-light transition-colors 
                           line-clamp-1 tracking-tight">
              {title}
            </h3>

            {/* Location with Gold Icon */}
            <div className="flex items-center gap-1.5 mt-2">
              <MapPin size={12} className="p-text shrink-0" />
              <span className="font-sans text-xs font-light text-[#8A8680] line-clamp-1">
                {location}
              </span>
            </div>
          </div>

          {/* Features */}
          {(beds !== undefined || baths !== undefined || sizeSqm !== undefined) && (
            <>
              <div className="h-px bg-white/5 w-full" />
              
              <div className="flex items-center gap-4 text-[#8A8680]">
                {beds !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <BedDouble size={14} className="text-gold/60" />
                    <span className="text-xs font-medium tracking-tight">{beds} Beds</span>
                  </div>
                )}
                {baths !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <Bath size={14} className="text-gold/60" />
                    <span className="text-xs font-medium tracking-tight">{baths} Baths</span>
                  </div>
                )}
                {sizeSqm !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <Maximize2 size={13} className="text-gold/60" />
                    <span className="text-xs font-medium tracking-tight">{sizeSqm}m²</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Link>

      {/* Agent Footer with Gold Hover Effect */}
      <div className="px-5 py-3.5 bg-linear-to-r from-black/20 to-transparent 
                      border-t border-white/5 flex items-center justify-between
                      group/footer">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-linear-to-br from-gold/20 to-gold/5 
                           border border-gold/30 flex items-center justify-center 
                           font-serif text-[10px] font-bold text-gold uppercase
                           group-hover/footer:border-gold/60 transition-colors">
              {agentInitials}
            </div>
            {/* Pulse Ring */}
            <div className="absolute inset-0 rounded-full border border-gold/40 
                            animate-ping opacity-0 group-hover/footer:opacity-100" />
          </div>
          <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-[#5A5750]
                           group-hover/footer:text-[#8A8680] transition-colors">
            {agentName}
          </span>
        </div>
        
        <motion.div 
          initial={{ x: 0 }}
          whileHover={{ x: 4 }}
          className=" "
        >
        <Link href={`/properties/${slug}`} className="flex items-center gap-1 text-gold/70 group-hover/footer:text-gold transition-colors ">
          <span className="text-[10px] font-bold uppercase tracking-tight">View Listing</span>
         {/* <ArrowRight size={12}/> */}
          </Link>
        </motion.div>
      </div>

      {/* Subtle Gold Accent Line - Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-linear-to-r from-transparent via-gold/30 to-transparent 
                      opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );

  return cardContent;
}

