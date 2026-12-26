"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Plus,
  Search,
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getAgentListings, deleteListing } from "@/actions/listing";
import { initializeFeaturedPayment } from "@/actions/featured";
import { FEATURED_PRICE_KES } from "@/lib/featured-config";

export default function ListingsPage() {
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [featuringId, setFeaturingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      const res = await getAgentListings();
      if (cancelled) return;
      if (res.ok) setListings(res.listings);
      setLoading(false);
    }

    void loadListings();

    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    const res = await deleteListing(deleteTarget.id);
    if (res.ok) {
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      setDeleteTarget(null);
    } else {
      setError(res.error);
    }
    setDeleting(false);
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
      window.location.href = res.url;
    });
  }

  const filteredListings = listings.filter(
    (l) =>
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.city.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-3xl font-normal text-ink">My Listings</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your property portfolio and performance.
          </p>
        </div>
        <Button
          onClick={() => router.push("/dashboard/listings/new")}
          className="bg-gold font-semibold text-ink hover:bg-gold-light"
        >
          <Plus size={18} className="mr-2" /> Add New Listing
        </Button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-600/25 bg-red-600/10 p-3 text-[12px] text-red-700">
          <AlertCircle size={14} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="cursor-pointer opacity-70 hover:opacity-100"
            aria-label="Dismiss error"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
          size={18}
        />
        <Input
          placeholder="Search by title or location..."
          className="h-12 border-line bg-surface pl-10 text-ink placeholder:text-ink-muted focus:border-gold-ink"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="mb-4 animate-spin text-gold-ink" size={32} />
          <p className="text-ink-muted">Loading your listings...</p>
        </div>
      ) : filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => {
            const isActiveFeatured =
              listing.featuredUntil && new Date(listing.featuredUntil) > new Date();
            const isFeaturingThis = featuringId === listing.id;
            const hasBeds = Number(listing.beds) > 0;
            const hasBaths = Number(listing.baths) > 0;

            return (
              <div
                key={listing.id}
                className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all hover:border-gold-line"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-paper">
                  <Image
                    src={listing.images[0] || "/placeholder-property.jpg"}
                    alt={listing.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex gap-2">
                    <span className="rounded bg-black/65 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      {listing.type.replace("_", " ")}
                    </span>
                    {isActiveFeatured && (
                      <span className="flex items-center gap-1 rounded bg-gold px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                        <Star size={8} fill="currentColor" /> Featured
                      </span>
                    )}
                  </div>
                  <div
                    className={`absolute right-3 top-3 rounded px-2 py-1 text-[10px] font-bold uppercase backdrop-blur-sm ${
                      listing.status === "ACTIVE"
                        ? "bg-emerald-600/90 text-white"
                        : listing.status === "PENDING"
                          ? "bg-amber-500/90 text-white"
                          : "bg-red-600/90 text-white"
                    }`}
                  >
                    {listing.status}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="mb-1.5 line-clamp-1 font-serif text-lg text-ink">
                    {listing.title}
                  </h3>

                  <div className="mb-4 flex items-center gap-1.5 text-xs text-ink-muted">
                    <MapPin size={12} className="shrink-0" />
                    <span className="truncate">
                      {listing.city}, {listing.county}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-line pt-4">
                    <div className="font-semibold text-gold-ink">
                      KES {Number(listing.price).toLocaleString("en-KE")}
                      {listing.priceNote && (
                        <span className="ml-1 text-[10px] font-normal text-ink-muted">
                          {listing.priceNote}
                        </span>
                      )}
                    </div>
                    {(hasBeds || hasBaths) && (
                      <div className="flex gap-3 text-[11px] text-ink-muted">
                        {hasBeds && <span>{listing.beds} Beds</span>}
                        {hasBaths && <span>{listing.baths} Baths</span>}
                      </div>
                    )}
                  </div>

                  {isActiveFeatured && (
                    <p className="mt-2 text-[10px] font-medium text-gold-ink">
                      Featured until{" "}
                      {new Date(listing.featuredUntil).toLocaleDateString("en-KE", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  )}

                  {/* Inline Action Icons with Hover Labels */}
                  <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => router.push(`/dashboard/listings/edit/${listing.id}`)}
                      title="Edit listing"
                      aria-label="Edit listing"
                      className="group/btn relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-ink-muted transition-colors hover:border-gold-ink hover:text-ink"
                    >
                      <Pencil size={14} />
                      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] font-medium text-paper opacity-0 shadow-sm transition-opacity group-hover/btn:opacity-100">
                        Edit
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.open(`/listings/${listing.slug}`, "_blank")}
                      title="View live listing"
                      aria-label="View live listing"
                      className="group/btn relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-ink-muted transition-colors hover:border-gold-ink hover:text-ink"
                    >
                      <ExternalLink size={14} />
                      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] font-medium text-paper opacity-0 shadow-sm transition-opacity group-hover/btn:opacity-100">
                        View live
                      </span>
                    </button>

                    {!isActiveFeatured && (
                      <button
                        type="button"
                        onClick={() => handleFeature(listing.id)}
                        disabled={isFeaturingThis}
                        title={`Feature for KES ${FEATURED_PRICE_KES}`}
                        aria-label={`Feature for KES ${FEATURED_PRICE_KES}`}
                        className="group/btn relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-gold-line bg-gold-soft/50 text-gold-ink transition-colors hover:bg-gold hover:text-ink disabled:opacity-50"
                      >
                        {isFeaturingThis ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Star size={14} fill="currentColor" />
                        )}
                        <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] font-medium text-paper opacity-0 shadow-sm transition-opacity group-hover/btn:opacity-100">
                          Feature · KES {FEATURED_PRICE_KES}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id: listing.id, title: listing.title })}
                      title="Delete listing"
                      aria-label="Delete listing"
                      className="group/btn relative ml-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-600/20 bg-red-600/5 text-red-700 transition-colors hover:bg-red-600/15"
                    >
                      <Trash2 size={14} />
                      <span className="pointer-events-none absolute -top-8 right-0 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] font-medium text-paper opacity-0 shadow-sm transition-opacity group-hover/btn:opacity-100">
                        Delete
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-12 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-paper">
            <Building2 className="text-ink-muted" size={30} />
          </div>
          <h2 className="mb-2 font-serif text-xl text-ink">No listings found</h2>
          <p className="mx-auto mb-8 max-w-sm text-sm text-ink-muted">
            {searchQuery
              ? `No listings match "${searchQuery}"`
              : "You haven't added any properties to your portfolio yet."}
          </p>
          {!searchQuery && (
            <Button
              onClick={() => router.push("/dashboard/listings/new")}
              className="bg-gold font-semibold text-ink hover:bg-gold-light"
            >
              Create Your First Listing
            </Button>
          )}
        </div>
      )}

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="border-line bg-paper text-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
              Delete listing?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ink-muted">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-ink">{deleteTarget?.title}</span>? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="border-line bg-surface text-ink hover:bg-paper"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="border border-red-600/25 bg-red-600/10 text-red-700 hover:bg-red-600/20"
            >
              {deleting ? (
                <>
                  <Loader2 size={14} className="mr-2 animate-spin" /> Deleting...
                </>
              ) : (
                "Yes, delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

