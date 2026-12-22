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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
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
  const agentName =
    listing.agent?.agencyName ?? listing.agent?.name ?? "WaziRent Agent";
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
      className={`group flex h-full flex-col rounded-2xl border bg-surface p-2 text-left shadow-card transition-shadow duration-300 hover:shadow-lift ${
        featured ? "border-gold" : "border-line"
      }`}
    >
      <div className="relative">
        <div
          className={`relative overflow-hidden rounded-xl bg-sunken ${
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
          {featured && (
            <span className="flex items-center gap-1 rounded-md bg-ink px-2.5 py-1 font-sans text-xs font-semibold text-gold-light">
              <Star size={11} className="fill-current" />
              Featured
            </span>
          )}
        </div>

        <div className="absolute right-2.5 top-2.5">
          <WishlistButton id={listing.id} />
        </div>
      </div>

      <div className="flex-1 px-2.5 pb-3 pt-3">
        <p className="flex flex-wrap items-baseline gap-x-1.5 font-sans">
          <span className="text-xl font-semibold leading-tight text-ink">
            {formatPrice(Number(listing.price))}
          </span>
          {listing.priceNote && (
            <span className="text-xs text-ink-muted">{listing.priceNote}</span>
          )}
        </p>
        <h3 className="mt-1 line-clamp-1 font-sans text-[15px] font-medium text-ink">
          <Link
            href={href}
            className="text-ink no-underline hover:text-gold-ink"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="line-clamp-1 font-sans text-sm text-ink-muted">
          {listing.city}, {listing.county}
        </p>

        {specs.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {specs.map((s) => (
              <li
                key={s}
                className="rounded-md bg-sunken px-2.5 py-1 font-sans text-xs font-semibold text-ink-soft"
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mx-2.5 flex items-center justify-between gap-3 border-t border-line pb-1 pt-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gold-soft font-sans text-xs font-bold text-gold-ink">
            {listing.agent?.image ? (
              <Image
                src={listing.agent.image}
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(agentName)
            )}
          </div>
          <span className="truncate font-sans text-[13px] font-medium text-ink">
            {agentName}
          </span>
        </div>

        <Link
          href={href}
          aria-label={`View ${listing.title}`}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 font-sans text-[13px] font-semibold text-white no-underline transition-colors hover:bg-ink-soft"
        >
          View home
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}
