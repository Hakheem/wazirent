import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getListingBySlug } from "@/actions/listing";
import { hasLead } from "@/actions/leads";
import ImageGallery from "../_components/ImageGallery";
import LeadButton from "../_components/LeadButton";
import WishlistButton from "../_components/WishlistButton";
import { LISTING_TYPE_LABELS } from "@/lib/listings";
import MapView from "../_components/MapView";
import {
  ArrowLeft, BedDouble, Bath, Maximize2, MapPin,
  CheckCircle, Star, Building2, User, ChevronLeft, ChevronRight,
} from "lucide-react";

function formatPrice(price: number): string {
  return `KES ${Number(price).toLocaleString("en-KE")}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Property not found — WaziRent" };
  return {
    title: `${listing.title} — WaziRent`,
    description: listing.description.slice(0, 160),
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  const role = (user as { role?: string })?.role ?? "USER";
  const isLoggedIn = !!user;

  let alreadyHasLead = false;
  if (user && role === "USER") {
    alreadyHasLead = await hasLead(listing.id);
  }

  const agent = listing.agent;
  const agentFirstName = agent.name?.split(" ")[0] ?? "The agent";
  const agentDisplayName = agent.agencyName ?? agent.name ?? "WaziRent Agent";
  const agentInitials = agentDisplayName
    .split(" ")
    .map((n: string) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const typeLabel = LISTING_TYPE_LABELS[listing.type] ?? listing.type;
  const isFeatured = listing.featuredUntil && new Date(listing.featuredUntil) > new Date();

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Back nav */}
      <div className="border-b border-white/[0.06] bg-[#0C0C0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link
            href="/properties"
            className="flex items-center gap-2 font-sans text-[12px] text-[#5A5750]
                       hover:text-[#F0EDE6] no-underline transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft size={14} />
            All properties
          </Link>
          <span className="text-[#3A3A3A]">/</span>
          <span className="font-sans text-[12px] text-[#3A3A3A] truncate max-w-[200px]">
            {listing.title}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Gallery with price overlay */}
        <div className="relative">
          <ImageGallery images={listing.images} title={listing.title} />

          {/* Price overlay - positioned absolutely over the gallery */}
          <div className="absolute bottom-6 right-6 z-10 lg:hidden">
            <div className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-4 shadow-2xl">
              <p className="font-sans text-[10px] uppercase tracking-[0.08em] text-[#5A5750] mb-0.5">
                Asking price
              </p>
              <p className="font-serif text-[28px] font-light text-[#C9A84C] leading-none">
                {formatPrice(listing.price)}
              </p>
            </div>
          </div>

          {/* Scroll hint for mobile */}
          <div className="absolute bottom-6 left-6 z-10 lg:hidden">
            <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-1.5">
              <ChevronRight size={12} className="text-[#C9A84C]" />
              <span className="font-sans text-[9px] font-medium uppercase tracking-wider text-white/80">
                Scroll for more
              </span>
              <ChevronLeft size={12} className="text-[#C9A84C]" />
            </div>
          </div>
        </div>

        {/* Content grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── Left: main content ──────────────────────────────────────────── */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {/* Title + badges */}
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <span
                  className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] px-3 py-1
                                 rounded-md bg-[#C9A84C]/90 text-[#0F0F0F]"
                >
                  {typeLabel}
                </span>
                {isFeatured && (
                  <span
                    className="flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase
                                   tracking-[0.08em] px-3 py-1 rounded-md text-[#0F0F0F] 
                                   bg-gradient-to-r from-[#C9A84C] to-[#E5C76E] shadow-[0_0_15px_rgba(201,168,76,0.3)]"
                  >
                    <Star size={9} strokeWidth={2.5} className="fill-[#0F0F0F]" />
                    FEATURED
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-4">
                <h1
                  className="font-serif text-[32px] lg:text-[38px] font-light text-[#F0EDE6]
                               leading-tight flex-1"
                >
                  {listing.title}
                </h1>
                <WishlistButton id={listing.id} />
              </div>

              <div className="flex items-center gap-1.5 mt-3">
                <MapPin size={14} className="text-[#5A5750] shrink-0" />
                <span className="font-sans text-[14px] text-[#8A8680]">
                  {listing.address}, {listing.city}, {listing.county}
                </span>
              </div>
            </div>

            {/* Key stats */}
            {(listing.beds !== null || listing.baths !== null || listing.sizeSqm !== null) && (
              <div
                className="flex items-center gap-6 flex-wrap p-5 rounded-[8px] w-fit bg-[#141414] border border-white/[0.06]"
              >
                {listing.beds !== null && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[6px] bg-[rgba(201,168,76,0.08)] flex items-center justify-center">
                      <BedDouble size={16} strokeWidth={1.5} className="text-[#C9A84C]" />
                    </div>
                    <div>
                      <p className="font-serif text-[22px] font-light text-[#F0EDE6] leading-none">
                        {listing.beds}
                      </p>
                      <p className="font-sans text-[11px] text-[#5A5750] mt-0.5">Bedrooms</p>
                    </div>
                  </div>
                )}
                {listing.baths !== null && (
                  <>
                    <div className="w-px h-10 bg-white/[0.06]" />
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[6px] bg-[rgba(201,168,76,0.08)] flex items-center justify-center">
                        <Bath size={16} strokeWidth={1.5} className="text-[#C9A84C]" />
                      </div>
                      <div>
                        <p className="font-serif text-[22px] font-light text-[#F0EDE6] leading-none">
                          {listing.baths}
                        </p>
                        <p className="font-sans text-[11px] text-[#5A5750] mt-0.5">Bathrooms</p>
                      </div>
                    </div>
                  </>
                )}
                {listing.sizeSqm !== null && (
                  <>
                    <div className="w-px h-10 bg-white/[0.06]" />
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[6px] bg-[rgba(201,168,76,0.08)] flex items-center justify-center">
                        <Maximize2 size={16} strokeWidth={1.5} className="text-[#C9A84C]" />
                      </div>
                      <div>
                        <p className="font-serif text-[22px] font-light text-[#F0EDE6] leading-none">
                          {listing.sizeSqm}
                        </p>
                        <p className="font-sans text-[11px] text-[#5A5750] mt-0.5">Square metres</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Description */}
            <div>
              <h2 className="font-serif text-[22px] font-light text-[#F0EDE6] mb-4">
                About this property
              </h2>
              <p className="font-sans text-[14px] text-[#8A8680] leading-[1.8] whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Amenities */}
            {listing.amenities.length > 0 && (
              <div>
                <h2 className="font-serif text-[22px] font-light text-[#F0EDE6] mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {listing.amenities.map((a) => (
                    <div
                      key={a}
                      className="flex items-center gap-2.5 p-3 rounded-[6px] bg-[#141414] border border-white/[0.06]"
                    >
                      <CheckCircle size={14} strokeWidth={1.5} className="text-[#C9A84C] shrink-0" />
                      <span className="font-sans text-[12px] text-[#8A8680]">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div>
              <h2 className="font-serif text-[22px] font-light text-[#F0EDE6] mb-4">Location</h2>
              <MapView county={listing.county} city={listing.city} address={listing.address} />
              <p className="font-sans text-[11px] text-[#3A3A3A] mt-2">
                Exact address shared after enquiry.
              </p>
            </div>
          </div>

          {/* ── Right: sticky sidebar ──────────────────────────────────────── */}
          <div className="flex flex-col gap-5 lg:sticky lg:top-8 h-fit">
            {/* Price + CTA - Hidden on mobile since it's now overlaid on gallery */}
            <div className="hidden lg:block bg-[#141414] border border-white/[0.07] rounded-[8px] p-6">
              <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750] mb-1">
                Asking price
              </p>
              <p className="font-serif text-[36px] font-light text-[#C9A84C] leading-none mb-1">
                {formatPrice(listing.price)}
              </p>
              {listing.priceNote && (
                <p className="font-sans text-[12px] text-[#5A5750] mb-5">{listing.priceNote}</p>
              )}

              <LeadButton
                listingId={listing.id}
                listingSlug={listing.slug}
                agentFirstName={agentFirstName}
                isLoggedIn={isLoggedIn}
                initialHasLead={alreadyHasLead}
                userRole={role}
              />

              <p className="font-sans text-[11px] text-[#3A3A3A] text-center mt-3">
                No fees. Enquiry is free and confidential.
              </p>
            </div>

            {/* Mobile CTA - Shows only on mobile, below gallery */}
            <div className="lg:hidden bg-[#141414] border border-white/[0.07] rounded-[8px] p-6">
              {listing.priceNote && (
                <p className="font-sans text-[12px] text-[#5A5750] mb-4">{listing.priceNote}</p>
              )}
              <LeadButton
                listingId={listing.id}
                listingSlug={listing.slug}
                agentFirstName={agentFirstName}
                isLoggedIn={isLoggedIn}
                initialHasLead={alreadyHasLead}
                userRole={role}
              />
              <p className="font-sans text-[11px] text-[#3A3A3A] text-center mt-3">
                No fees. Enquiry is free and confidential.
              </p>
            </div>

            {/* Agent card */}
            <div className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-6">
              <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A] mb-4">
                Listed by
              </p>

              <div className="flex items-start gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-full overflow-hidden border border-[#C9A84C]/20
                                bg-[rgba(201,168,76,0.07)] flex items-center justify-center shrink-0"
                >
                  {agent.image ? (
                    <Image
                      src={agent.image}
                      alt={agentDisplayName}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-serif text-[16px] font-medium text-[#C9A84C]">
                      {agentInitials}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-[14px] font-semibold text-[#F0EDE6] leading-tight truncate">
                    {agentDisplayName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    {agent.agentType === "AGENCY" ? (
                      <Building2 size={11} strokeWidth={1.5} className="text-[#5A5750]" />
                    ) : (
                      <User size={11} strokeWidth={1.5} className="text-[#5A5750]" />
                    )}
                    <span className="font-sans text-[11px] text-[#5A5750]">
                      {agent.agentType === "AGENCY" ? "Agency" : "Independent agent"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {(agent.county || agent.town) && (
                  <div className="flex items-center gap-2">
                    <MapPin size={12} strokeWidth={1.5} className="text-[#5A5750] shrink-0" />
                    <span className="font-sans text-[12px] text-[#8A8680]">
                      {[agent.town, agent.county].filter(Boolean).join(", ")}
                    </span>
                  </div>
                )}
                {agent.earbLicense && (
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle size={12} strokeWidth={1.5} className="text-[#4CAF7C] shrink-0" />
                    <span className="font-sans text-[11px] text-[#4CAF7C]">EARB Verified Agent</span>
                  </div>
                )}
              </div>

              {agent.pitch && (
                <p
                  className="font-sans text-[12px] text-[#5A5750] leading-relaxed mt-4 pt-4
                              border-t border-white/[0.05] italic"
                >
                  &ldquo;{agent.pitch}&rdquo;
                </p>
              )}
            </div>

            {/* Listing meta */}
            <div className="bg-[#141414] border border-white/[0.06] rounded-[8px] p-4">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <span className="font-sans text-[11px] text-[#3A3A3A]">Listed</span>
                  <span className="font-sans text-[11px] text-[#8A8680]">
                    {new Date(listing.createdAt).toLocaleDateString("en-KE", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-[11px] text-[#3A3A3A]">Reference</span>
                  <span className="font-mono text-[11px] text-[#5A5750] uppercase">
                    {listing.slug.slice(-8)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


