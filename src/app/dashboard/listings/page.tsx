"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  MoreHorizontal,
  ExternalLink,
  Pencil,
  Trash2,
  Loader2,
  Building2,
  MapPin,
  Star,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getAgentListings, deleteListing } from "@/actions/listing";
import { initializeFeaturedPayment } from "@/actions/featured";
import { FEATURED_PRICE_KES } from "@/lib/featured-config";

export default function ListingsPage() {
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [listings,     setListings]     = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [searchQuery,  setSearchQuery]  = useState("");
  const [featuringId,  setFeaturingId]  = useState<string | null>(null);
  const [error,        setError]        = useState("");
  const [, startTransition] = useTransition();

  async function fetchListings() {
    setLoading(true);
    const res = await getAgentListings();
    if (res.ok) setListings(res.listings);
    setLoading(false);
  }

  useEffect(() => { fetchListings(); }, []);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    const res = await deleteListing(id);
    if (res.ok) setListings(prev => prev.filter(l => l.id !== id));
    else setError(res.error);
  }

  async function handleFeature(id: string) {
    setFeaturingId(id);
    setError("");
    startTransition(async () => {
      const res = await initializeFeaturedPayment(id);
      if (!res.ok) {
        setError(res.error);
        setFeaturingId(null);
        return;
      }
      // Redirect to Paystack checkout
      window.location.href = res.url;
    });
  }

  const filteredListings = listings.filter(l =>
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#F0EDE6]">My Listings</h1>
          <p className="text-[#8A8680] text-sm mt-1">
            Manage your property portfolio and performance.
          </p>
        </div>
        <Button
          onClick={() => router.push("/dashboard/listings/new")}
          className="bg-[#C9A84C] text-[#0F0F0F] hover:bg-[#E2C47A] font-semibold">
          <Plus size={18} className="mr-2" /> Add New Listing
        </Button>
      </div>

      {/* Error toast */}
      {error && (
        <div className="mb-5 p-3 rounded-[6px] bg-red-500/10 border border-red-500/20
                        flex items-center gap-2 text-red-400 text-[12px]">
          <AlertCircle size={14} />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError("")} className="cursor-pointer opacity-70 hover:opacity-100">
            <X size={12} />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#3A3A3A]" size={18} />
        <Input
          placeholder="Search by title or location..."
          className="pl-10 bg-[#141414] border-white/[0.08] text-[#F0EDE6] h-12"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Listings grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#C9A84C] mb-4" size={32} />
          <p className="text-[#8A8680]">Loading your listings...</p>
        </div>
      ) : filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map(listing => {
            const isActiveFeatured =
              listing.featuredUntil && new Date(listing.featuredUntil) > new Date();
            const isFeaturingThis = featuringId === listing.id;

            return (
              <div key={listing.id}
                className="bg-[#141414] border border-white/[0.07] rounded-lg overflow-hidden
                           group hover:border-[#C9A84C]/30 transition-all">

                {/* Thumbnail */}
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={listing.images[0] || "/placeholder-property.jpg"}
                    alt={listing.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2 py-1 bg-black/60 backdrop-blur-md text-[10px] font-bold
                                     text-[#F0EDE6] rounded uppercase tracking-wider">
                      {listing.type.replace("_", " ")}
                    </span>
                    {isActiveFeatured && (
                      <span className="px-2 py-1 bg-[#C9A84C] text-[10px] font-bold
                                       text-black rounded uppercase tracking-wider flex items-center gap-1">
                        <Star size={8} fill="black" /> Featured
                      </span>
                    )}
                  </div>
                  <div className={`absolute top-3 right-3 px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    listing.status === "ACTIVE"  ? "bg-green-500/20 text-green-400"  :
                    listing.status === "PENDING" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {listing.status}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-serif text-lg text-[#F0EDE6] line-clamp-1 flex-1 mr-2">
                      {listing.title}
                    </h3>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 hover:bg-white/5 rounded transition-colors
                                           text-[#5A5750] shrink-0">
                          <MoreHorizontal size={20} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end"
                        className="bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6]">

                        <DropdownMenuItem
                          onClick={() => router.push(`/dashboard/listings/edit/${listing.id}`)}>
                          <Pencil size={14} className="mr-2" /> Edit
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => window.open(`/listings/${listing.slug}`, "_blank")}>
                          <ExternalLink size={14} className="mr-2" /> View Live
                        </DropdownMenuItem>

                        {/* Feature option — only shown if not already featured */}
                        {!isActiveFeatured && (
                          <>
                            <DropdownMenuSeparator className="bg-white/[0.06]" />
                            <DropdownMenuItem
                              onClick={() => handleFeature(listing.id)}
                              disabled={isFeaturingThis}
                              className="text-[#C9A84C] focus:text-[#C9A84C] focus:bg-[rgba(201,168,76,0.08)]">
                              {isFeaturingThis
                                ? <><Loader2 size={14} className="mr-2 animate-spin" /> Redirecting…</>
                                : <><Star size={14} className="mr-2" fill="currentColor" /> Feature · KES {FEATURED_PRICE_KES}</>
                              }
                            </DropdownMenuItem>
                          </>
                        )}

                        <DropdownMenuSeparator className="bg-white/[0.06]" />

                        <DropdownMenuItem
                          onClick={() => handleDelete(listing.id)}
                          className="text-red-400 focus:text-red-400 focus:bg-red-400/10">
                          <Trash2 size={14} className="mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center gap-1.5 text-[#8A8680] text-xs mb-4">
                    <MapPin size={12} />
                    {listing.city}, {listing.county}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/[0.05]">
                    <div className="text-[#C9A84C] font-semibold">
                      KES {Number(listing.price).toLocaleString()}
                      {listing.priceNote && (
                        <span className="text-[10px] text-[#5A5750] font-normal ml-1">
                          {listing.priceNote}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-3 text-[11px] text-[#8A8680]">
                      {listing.beds  && <span>{listing.beds} Beds</span>}
                      {listing.baths && <span>{listing.baths} Baths</span>}
                    </div>
                  </div>

                  {/* Featured expiry note */}
                  {isActiveFeatured && (
                    <p className="mt-2 text-[10px] text-[#C9A84C]/60">
                      Featured until{" "}
                      {new Date(listing.featuredUntil).toLocaleDateString("en-KE", {
                        day: "numeric", month: "short",
                      })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#141414] border border-white/[0.07] rounded-xl p-12 text-center">
          <div className="w-16 h-16 bg-white/[0.03] rounded-full flex items-center justify-center
                          mx-auto mb-4">
            <Building2 className="text-[#3A3A3A]" size={32} />
          </div>
          <h2 className="text-[#F0EDE6] text-xl font-serif mb-2">No listings found</h2>
          <p className="text-[#8A8680] max-w-sm mx-auto mb-8">
            {searchQuery
              ? `No listings match "${searchQuery}"`
              : "You haven't added any properties to your portfolio yet."}
          </p>
          {!searchQuery && (
            <Button
              onClick={() => router.push("/dashboard/listings/new")}
              className="bg-[#C9A84C] text-[#0F0F0F] hover:bg-[#E2C47A]">
              Create Your First Listing
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

