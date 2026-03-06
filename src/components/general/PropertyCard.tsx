"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BedDouble, Bath, Maximize2, MapPin, Star } from "lucide-react";
import { Merriweather } from "next/font/google";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import WishlistButton from "@/app/(main)/properties/_components/WishlistButton";
import { LISTING_TYPE_LABELS } from "@/lib/listings";
import type { ListingWithAgent } from "@/actions/listing";

const merriweather = Merriweather({
  subsets:  ["latin"],
  weight:   ["400", "700"],
  variable: "--font-merriweather",
  display:  "swap",
});

function formatPrice(price: number): string {
  return `KES ${Number(price).toLocaleString("en-KE")}`;
}

function getInitials(name: string | null | undefined): string {
  if (!name) return "WR";
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

/** * Correctly parses either a Date object or an ISO string.
 */
function isFeaturedActive(featuredUntil: Date | string | null | undefined): boolean {
  if (!featuredUntil) return false;
  return new Date(featuredUntil) > new Date();
}

interface PropertyCardProps {
  listing: ListingWithAgent;
}

export default function PropertyCard({ listing }: PropertyCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!listing) return null;

  const featured    = isFeaturedActive(listing.featuredUntil);
  const typeLabel   = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const imageSrc    = listing.images?.[0] ?? "/placeholder-property.jpg";
  const agentName   = listing.agent?.agencyName ?? listing.agent?.name ?? "WaziRent Agent";
  const initials    = getInitials(agentName);
  const location    = `${listing.city}, ${listing.county}`;
  const price       = Number(listing.price);

  // Converts the serialized createdAt string back into a Date for calculation
  const daysAgo = Math.floor(
    (Date.now() - new Date(listing.createdAt).getTime()) / 86_400_000
  );
  const isNew = daysAgo <= 3 && !featured;

  // Get badge color based on property type
  const getTypeBadgeColors = (type: string) => {
    const colors: Record<string, string> = {
      FOR_SALE: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      FOR_RENT: "bg-green-500/20 text-green-400 border-green-500/30",
      AIRBNB: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      SHORT_LET: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      LEASE: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
      LAND_FOR_SALE: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      COMMERCIAL: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    };
    return colors[type] || "bg-white/10 text-white/70 border-white/20";
  };

  return (
    <div
      className={`group relative flex flex-col rounded-md overflow-hidden transition-all duration-500
                  ${featured
                    ? "bg-gradient-to-b from-[#1E1E1E] to-[#1A1A1A] border-2 border-[#C9A84C] shadow-[0_0_30px_-8px_rgba(201,168,76,0.3)]"
                    : "bg-gradient-to-b from-[#1E1E1E] to-[#1A1A1A] border border-white/5 hover:border-[#C9A84C]/40 hover:shadow-[0_15px_20px_-12px_rgba(201,168,76,0.2)]"
                  }`}
    >
      {/* Featured top glow */}
      {featured && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent z-10" />
      )}

      <div className="relative overflow-hidden">
        <AspectRatio ratio={4 / 3}>
          {!imageLoaded && (
            <Skeleton className="absolute inset-0 bg-[#2A2A2A] animate-pulse" />
          )}
          <Image
            src={imageSrc}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-all duration-300
                        group-hover:scale-[1.03] ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setImageLoaded(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/20
                          opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
        </AspectRatio>

        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          <span className={`backdrop-blur-md bg-gray-50 text-white font-sans text-[9px]
                           font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-sm shadow-xl
                           ${getTypeBadgeColors(listing.type)}`}>
            {typeLabel}
          </span>
          {isNew && (
            <span className="bg-[#4CAF7C] backdrop-blur-md text-white font-sans text-[9px]
                             font-bold uppercase tracking-[0.12em] px-2.5 py-1.5 rounded-sm shadow-xl">
              New
            </span>
          )}
          {featured && (
            <span className="flex items-center gap-1 bg-[#C9A84C] text-[#0F0F0F]
                             font-sans text-[9px] font-bold uppercase tracking-[0.12em]
                             px-2.5 py-1.5 rounded-sm shadow-xl">
              <Star  className="fill-[#C9A84C] h-full " strokeWidth={0} />
              Featured
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 z-10">
          <WishlistButton id={listing.id} />
        </div>
      </div>

      <Link href={`/properties/${listing.slug}`} className="block no-underline flex-1">
        <div className="p-5 space-y-4">
          <div>
            <div className="flex items-baseline gap-1.5 mb-1.5">
              <span className={`${merriweather.className} text-xl font-bold text-[#C9A84C] leading-none`}>
                {formatPrice(price)}
              </span>
              {listing.priceNote && (
                <span className="font-sans text-[10px] font-light text-[#5A5750] uppercase tracking-wider">
                  {listing.priceNote}
                </span>
              )}
            </div>

            <h3 className="font-sans text-[15px] font-semibold text-[#F0EDE6]
                           group-hover:text-[#E2C47A] transition-colors line-clamp-1 tracking-tight">
              {listing.title}
            </h3>

            <div className="flex items-center gap-1.5 mt-2">
              <MapPin size={12} className="text-[#5A5750] shrink-0" />
              <span className="font-sans text-xs font-light text-[#8A8680] line-clamp-1">
                {location}
              </span>
            </div>
          </div>

          {(listing.beds !== null || listing.baths !== null || listing.sizeSqm !== null) && (
            <>
              <div className="h-px bg-white/5 w-full" />
              <div className="flex items-center gap-4 text-[#8A8680]">
                {listing.beds != null && (
                  <div className="flex items-center gap-1.5">
                    <BedDouble size={14} className="text-[#C9A84C]/60" />
                    <span className="text-xs font-medium">{listing.beds} Beds</span>
                  </div>
                )}
                {listing.baths != null && (
                  <div className="flex items-center gap-1.5">
                    <Bath size={14} className="text-[#C9A84C]/60" />
                    <span className="text-xs font-medium">{listing.baths} Baths</span>
                  </div>
                )}
                {listing.sizeSqm != null && (
                  <div className="flex items-center gap-1.5">
                    <Maximize2 size={13} className="text-[#C9A84C]/60" />
                    <span className="text-xs font-medium">{listing.sizeSqm}m²</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Link>

      <div className={`px-5 py-3.5 bg-gradient-to-r from-black/20 to-transparent
                      border-t border-white/5 flex items-center justify-between group/footer
                      ${featured ? 'bg-[#C9A84C]/5' : ''}`}>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#C9A84C]/20 to-[#C9A84C]/5
                           border border-[#C9A84C]/30 flex items-center justify-center
                           font-serif text-[10px] font-bold text-[#C9A84C] uppercase
                           group-hover/footer:border-[#C9A84C]/60 transition-colors overflow-hidden">
              {listing.agent?.image ? (
                <Image
                  src={listing.agent.image}
                  alt={agentName}
                  width={28}
                  height={28}
                  className="w-full h-full object-cover"
                />
              ) : initials}
            </div>
            <div className="absolute inset-0 rounded-full border border-[#C9A84C]/40
                            animate-ping opacity-0 group-hover/footer:opacity-100" />
          </div>
          <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-[#5A5750]
                           group-hover/footer:text-[#8A8680] transition-colors truncate max-w-[120px]">
            {agentName}
          </span>
        </div>

        <Link
          href={`/properties/${listing.slug}`}
          className="flex items-center gap-1 text-[#C9A84C] hover:text-[#E2C47A]
                     transition-colors no-underline text-[10px] font-bold uppercase tracking-tight"
        >
          View
        </Link>
      </div>

      {/* Featured bottom glow */}
      {featured && (
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent" />
      )}
    </div>
  );
}

