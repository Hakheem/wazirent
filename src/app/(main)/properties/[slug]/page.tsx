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
import ReportButton from "@/components/forms/ReportButton";
import { LISTING_TYPE_LABELS } from "@/lib/listings";
import MapView from "../_components/MapView";
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  CheckCircle,
  Star,
  Building2,
  User,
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
  const isFeatured =
    listing.featuredUntil && new Date(listing.featuredUntil) > new Date();

  return (
    <div className="min-h-screen bg-paper pb-24 text-ink lg:pb-16">
      {/* Breadcrumb bar */}
      <div className="border-b border-line bg-surface/60 pt-20 lg:pt-24">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} />
            All properties
          </Link>
          <span className="text-line">/</span>
          <span className="max-w-xs truncate text-xs text-ink-muted">{listing.title}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <ImageGallery images={listing.images} title={listing.title} />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main content — flat editorial sections */}
          <div className="flex flex-col gap-8 lg:col-span-2">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-gold-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-ink">
                  {typeLabel}
                </span>
                {isFeatured && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
                    <Star size={10} className="fill-ink" />
                    Featured
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-4">
                <h1 className="font-serif text-3xl font-light leading-tight text-ink lg:text-4xl">
                  {listing.title}
                </h1>
                <WishlistButton id={listing.id} />
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-sm text-ink-muted">
                <MapPin size={15} className="shrink-0 text-gold-ink" />
                <span>
                  {listing.address}, {listing.city}, {listing.county}
                </span>
              </div>
            </div>

            {/* Inline specs strip (flat, hairline dividers) */}
            {(listing.beds !== null ||
              listing.baths !== null ||
              listing.sizeSqm !== null) && (
              <div className="flex flex-wrap items-center gap-6 border-y border-line py-4">
                {listing.beds !== null && (
                  <div className="flex items-center gap-2.5">
                    <BedDouble size={17} className="text-gold-ink" />
                    <span className=" font-medium text-ink">
                      {listing.beds}
                    </span>
                    <span className="text-xs text-ink-muted">Beds</span>
                  </div>
                )}
                {listing.baths !== null && (
                  <div className="flex items-center gap-2.5">
                    <Bath size={17} className="text-gold-ink" />
                    <span className="font-medium text-ink">
                      {listing.baths}
                    </span>
                    <span className="text-xs text-ink-muted">Baths</span>
                  </div>
                )}
                {listing.sizeSqm !== null && (
                  <div className="flex items-center gap-2.5">
                    <Maximize2 size={17} className="text-gold-ink" />
                    <span className=" font-medium text-ink">
                      {listing.sizeSqm}
                    </span>
                    <span className="text-xs text-ink-muted">m²</span>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div>
              <h2 className="mb-3 font-serif text-2xl font-normal text-ink">
                About this property
              </h2>
              <p className="whitespace-pre-line font-sans text-sm leading-[1.8] text-ink-muted">
                {listing.description}
              </p>
            </div>

            {/* Amenities (flat inline list) */}
            {listing.amenities.length > 0 && (
              <div className="border-t border-line pt-6">
                <h2 className="mb-3 font-serif text-2xl font-normal text-ink">Amenities</h2>
                <div className="flex flex-wrap gap-x-12 gap-y-2 ">
                  {listing.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-ink">
                      <CheckCircle size={15} className="shrink-0 text-gold-ink" />
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            <div className="border-t border-line pt-6">
              <h2 className="mb-3 font-serif text-2xl font-normal text-ink">Location</h2>
              <MapView
                county={listing.county}
                city={listing.city}
                address={listing.address}
              />
              <p className="mt-2 text-xs text-ink-muted">
                Exact address shared after enquiry.
              </p>
            </div>
          </div>

          {/* Sticky sidebar — only enquiry card + agent card */}
          <aside className="flex h-fit flex-col gap-6 lg:sticky lg:top-24">
            <div className="hidden p-6 lg:block">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Asking price
              </p>
              <p className="mt-1 font-serif text-4xl font-medium text-gold-ink">
                {formatPrice(listing.price)}
              </p>
              {listing.priceNote && (
                <p className="mt-1 text-xs text-ink-muted">{listing.priceNote}</p>
              )}
              <div className="mt-5">
                <LeadButton
                  listingId={listing.id}
                  listingSlug={listing.slug}
                  agentFirstName={agentFirstName}
                  isLoggedIn={isLoggedIn}
                  initialHasLead={alreadyHasLead}
                  userRole={role}
                />
                <ReportButton listingId={listing.id} />
              </div>
              <p className="mt-3 text-center text-[11px] text-ink-muted">
                No fees. Enquiry is free and confidential.
              </p>
            </div>

            <div className=" p-6">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Listed by
              </p>
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-gold-soft">
                  {agent.image ? (
                    <Image
                      src={agent.image}
                      alt={agentDisplayName}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-serif text-base font-semibold text-gold-ink">
                      {agentInitials}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {agentDisplayName}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                    {agent.agentType === "AGENCY" ? (
                      <Building2 size={12} />
                    ) : (
                      <User size={12} />
                    )}
                    <span>
                      {agent.agentType === "AGENCY" ? "Agency" : "Independent agent"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-ink-muted">
                {(agent.county || agent.town) && (
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="shrink-0 text-gold-ink" />
                    <span>{[agent.town, agent.county].filter(Boolean).join(", ")}</span>
                  </div>
                )}
                {agent.earbLicense && (
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle size={13} className="shrink-0" />
                    <span className="font-medium">EARB Verified Agent</span>
                  </div>
                )}
              </div>

              {agent.pitch && (
                <p className="mt-4 border-t border-line pt-4 text-xs italic leading-relaxed text-ink-muted">
                  &ldquo;{agent.pitch}&rdquo;
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-ink-muted">
                <span>
                  Listed{" "}
                  {new Date(listing.createdAt).toLocaleDateString("en-KE", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="font-mono uppercase">Ref {listing.slug.slice(-8)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile sticky enquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-ink-muted">Price</p>
            <p className="truncate font-serif text-xl font-medium text-gold-ink">
              {formatPrice(listing.price)}
            </p>
          </div>
          <div className="w-48 shrink-0">
            <LeadButton
              listingId={listing.id}
              listingSlug={listing.slug}
              agentFirstName={agentFirstName}
              isLoggedIn={isLoggedIn}
              initialHasLead={alreadyHasLead}
              userRole={role}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

