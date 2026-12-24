"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useWishlistStore } from "@/store/wishlistStore";
import { getSavedListings } from "@/actions/account";
import PropertyCard from "@/components/general/PropertyCard";
import type { ListingWithAgent } from "@/actions/listing";

type RawListing = Awaited<ReturnType<typeof getSavedListings>>[number];

function serialize(l: RawListing): ListingWithAgent {
  return {
    ...l,
    price: Number(l.price),
    featuredUntil: l.featuredUntil ? l.featuredUntil.toISOString() : null,
  } as unknown as ListingWithAgent;
}

function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div className="aspect-[4/3] w-full animate-pulse bg-paper" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-paper" />
          <div className="h-3 w-14 animate-pulse rounded bg-paper" />
        </div>
        <div className="h-5 w-4/5 animate-pulse rounded bg-paper" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-paper" />
        <div className="flex items-center justify-between border-t border-line pt-3">
          <div className="h-5 w-28 animate-pulse rounded bg-paper" />
          <div className="h-4 w-12 animate-pulse rounded bg-paper" />
        </div>
      </div>
    </div>
  );
}

export default function SavedListingsClient() {
  const ids = useWishlistStore((s) => s.items);
  const idsKey = useMemo(() => ids.join(","), [ids]);

  const [listings, setListings] = useState<ListingWithAgent[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const loading = ids.length > 0 && loadedKey !== idsKey;
  const skeletonCount = Math.min(Math.max(ids.length, 2), 8);

  useEffect(() => {
    if (ids.length === 0) return;

    let cancelled = false;
    getSavedListings(ids)
      .then((data) => {
        if (cancelled) return;
        setListings(data.map(serialize));
        setLoadedKey(idsKey);
      })
      .catch(() => {
        if (cancelled) return;
        setListings([]);
        setLoadedKey(idsKey);
      });

    return () => {
      cancelled = true;
    };
  }, [ids, idsKey]);

  const visibleListings = ids.length === 0 ? [] : listings;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <section className="border-b border-line bg-surface/60 pt-24 pb-8 lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-2 flex items-center gap-2">
            <Heart size={15} className="text-gold-ink" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted">
              Wishlist
            </span>
          </div>
          <h1 className="font-serif text-4xl font-light text-ink md:text-[42px]">
            Saved Properties
          </h1>
          <p className="mt-1.5 font-sans text-sm text-ink-muted">
            {ids.length} saved {ids.length === 1 ? "property" : "properties"}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading saved properties"
            className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4"
          >
            {Array.from({ length: skeletonCount }).map((_, idx) => (
              <PropertyCardSkeleton key={idx} />
            ))}
          </div>
        ) : ids.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface px-6 py-24 text-center">
            <Heart size={36} strokeWidth={1.5} className="mx-auto mb-4 text-ink-muted/50" />
            <p className="font-serif text-3xl font-light text-ink">No saved properties</p>
            <p className="mx-auto mt-2 max-w-sm font-sans text-sm text-ink-muted">
              Tap the heart icon on any listing to save it here for later.
            </p>
            <Link
              href="/properties"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-gold px-5 font-sans text-xs font-semibold text-ink transition-colors hover:bg-gold-light"
            >
              Browse properties →
            </Link>
          </div>
        ) : (
          <>
            {ids.length > visibleListings.length && (
              <p className="mb-5 font-sans text-xs text-ink-muted">
                {ids.length - visibleListings.length} saved propert
                {ids.length - visibleListings.length === 1 ? "y has" : "ies have"} been removed or are no longer available.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4">
              {visibleListings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

