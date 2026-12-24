"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import WishlistButton from "@/app/(main)/properties/_components/WishlistButton";
import { LISTING_TYPE_LABELS } from "@/lib/listings";
import type { ListingWithAgent } from "@/actions/listing";

function formatPrice(price: number): string {
  return `KES ${price.toLocaleString("en-KE")}`;
}

/** Accepts a Date or an ISO string. */
function isFeaturedActive(
  featuredUntil: Date | string | null | undefined,
  now: number,
): boolean {
  if (!featuredUntil) return false;
  return new Date(featuredUntil).getTime() > now;
}

interface PropertyCardProps {
  listing: ListingWithAgent;
  /** Shorter photo, for tight spaces such as the hero. */
  compact?: boolean;
}

export default function PropertyCard({
  listing,
  compact = false,
}: PropertyCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  // Read the clock once per card, so rendering stays pure.
  const [now] = useState(() => Date.now());

  if (!listing) return null;

  const href = `/properties/${listing.slug}`;
  const featured = isFeaturedActive(listing.featuredUntil, now);
  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const imageSrc = listing.images?.[0] ?? "/placeholder-property.jpg";
  const daysAgo = Math.floor(
    (now - new Date(listing.createdAt).getTime()) / 86_400_000,
  );
  const isNew = daysAgo <= 3 && !featured;

  const specs = [
    listing.beds != null && `${listing.beds} Bed`,
    listing.baths != null && `${listing.baths} Bath`,
    listing.sizeSqm != null && `${listing.sizeSqm} m²`,
  ].filter(Boolean) as string[];

  return (
    <article
      className={`group flex h-full flex-col rounded-xl border bg-surface p-2 text-left transition-shadow duration-300 hover:shadow-md ${
        featured ? "border-gold" : "border-line"
      }`}
    >
      <div className="relative">
        <div
          className={`relative overflow-hidden rounded-lg bg-sunken ${
            compact
              ? "aspect-[16/10] [@media(max-height:760px)]:aspect-[16/7]"
              : "aspect-[4/3]"
          }`}
        >
          {!imageLoaded && <Skeleton className="absolute inset-0 bg-sunken" />}
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition duration-500 group-hover:scale-[1.03] ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
          />
        </div>

        <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-sm bg-gold px-2.5 py-1 font-sans text-xs font-semibold text-ink">
            {typeLabel}
          </span>
          {isNew && (
            <span className="rounded-sm bg-surface px-2.5 py-1 font-sans text-xs font-semibold text-ink">
              New
            </span>
          )}
          {/* {featured && (
            <span className="flex items-center gap-1 rounded-md bg-ink px-2.5 py-1 font-sans text-xs font-semibold text-gold-light">
              <Star size={11} className="fill-current" />
              Featured
            </span>
          )} */}
        </div>

        <div className="absolute right-2.5 top-2.5">
          <WishlistButton id={listing.id} />
        </div>
      </div>

      <div className="flex-1 px-2.5 py-3">
        <h3 className="line-clamp-1 font-sans text-lg font-semibold leading-snug text-ink">
          <Link href={href} className="text-ink no-underline hover:text-gold-ink">
            {listing.title}
          </Link>
        </h3>

        <p className="mt-1 flex items-center gap-1 line-clamp-1 font-sans text-xs text-ink-muted">
          <span className="truncate">
            {listing.city}, {listing.county}
          </span>
        </p>

        {/* Single-line swipeable specs row on phones */}
        {specs.length > 0 && (
          <ul className="mt-3 flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap font-sans text-xs font-medium text-ink-soft [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {specs.map((s, index) => (
              <li key={s} className="flex shrink-0 items-center gap-2">
                {index > 0 && (
                  <span className="text-ink-faint" aria-hidden="true">
                    ·
                  </span>
                )}
                <span>{s}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mx-2.5 flex flex-col items-stretch justify-between gap-2.5 border-t border-line pb-1 pt-3 md:flex-row md:items-center">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-sans">
          <span className="text-xl font-bold leading-tight tracking-tight text-ink">
            {formatPrice(Number(listing.price))}
          </span>
          {listing.priceNote && (
            <span className="text-xs text-ink-muted">{listing.priceNote}</span>
          )}
        </p>

        <Link
          href={href}
          aria-label={`View details for ${listing.title}`}
          className="flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 font-sans text-[13px] font-semibold text-white no-underline transition-colors hover:bg-ink-soft md:w-auto"
        >
          View details
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}


