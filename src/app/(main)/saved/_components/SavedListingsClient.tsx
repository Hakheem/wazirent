"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import Link from "next/link";
import { useWishlistStore } from "@/store/wishlistStore";
import { getSavedListings } from "@/actions/account";
import PropertyCard from "@/components/general/PropertyCard";
import type { ListingWithAgent } from "@/actions/listing";

// getSavedListings returns raw Prisma rows where featuredUntil is Date | null.
// PropertyCard expects ListingWithAgent where featuredUntil is string | null.
// Serialize here before passing down.
type RawListing = Awaited<ReturnType<typeof getSavedListings>>[number];

function serialize(l: RawListing): ListingWithAgent {
  return {
    ...l,
    price:         Number(l.price),
    featuredUntil: l.featuredUntil ? l.featuredUntil.toISOString() : null,
  } as unknown as ListingWithAgent;
}

export default function SavedListingsClient() { 
  const ids = useWishlistStore((s) => s.items);
  const [listings, setListings] = useState<ListingWithAgent[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    if (ids.length === 0) { setLoading(false); return; }
    setLoading(true);
    getSavedListings(ids).then((data) => {
      setListings(data.map(serialize));
      setLoading(false);
    });
  }, [ids]);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="bg-[#0C0C0C] border-b border-white/6 pt-24 lg:pt-[6rem] pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-[40px] font-light text-[#F0EDE6] mb-1">Saved Properties</h1>
          <p className="font-sans text-[13px] text-[#5A5750]">
            {ids.length} saved {ids.length === 1 ? "property" : "properties"}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={24} className="text-[#C9A84C] animate-spin" />
          </div>
        ) : ids.length === 0 ? (
          <div className="py-24 text-center">
            <Heart size={40} className="text-[#2A2A2A] mx-auto mb-4" />
            <p className="font-serif text-[26px] font-light text-[#5A5750] mb-2">No saved properties</p>
            <p className="font-sans text-[13px] text-[#3A3A3A] mb-6">
              Tap the heart icon on any listing to save it here.
            </p>
            <Link href="/properties"
              className="font-sans text-[12px] text-[#C9A84C] hover:text-[#E2C47A] no-underline transition-colors">
              Browse properties →
            </Link>
          </div>
        ) : (
          <>
            {ids.length > listings.length && (
              <p className="font-sans text-[12px] text-[#3A3A3A] mb-5">
                {ids.length - listings.length} saved propert
                {ids.length - listings.length === 1 ? "y has" : "ies have"} been removed or are no longer available.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
              {listings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

