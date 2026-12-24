import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Home, MapPin, X } from "lucide-react";
import { getActiveListings, getSiteStats } from "@/actions/listing";
import PropertiesClient, { DesktopSidebar } from "./_components/PropertiesClient";
import PropertyCard from "@/components/general/PropertyCard";
import { KENYAN_COUNTIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

function str(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : Array.isArray(v) ? v[0] : "";
}

function buildUrl(
  params: { [key: string]: string | string[] | undefined },
  overrides: Record<string, string | string[] | null>
): string {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (k in overrides || !v) return;
    if (Array.isArray(v)) v.forEach((x) => x && p.append(k, x));
    else if (v !== "0" && v !== "all") p.set(k, v);
  });
  Object.entries(overrides).forEach(([k, v]) => {
    p.delete(k);
    if (!v) return;
    if (Array.isArray(v)) v.forEach((x) => x && p.append(k, x));
    else if (v !== "0" && v !== "all") p.set(k, v);
  });
  const qs = p.toString();
  return qs ? `/properties?${qs}` : "/properties";
}

export default async function PropertiesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;

  const q = str(sp.q);
  const type = str(sp.type);
  const county = str(sp.county);
  const minPrice = sp.minPrice ? parseInt(str(sp.minPrice), 10) : undefined;
  const maxPrice = sp.maxPrice ? parseInt(str(sp.maxPrice), 10) : undefined;
  const beds = sp.beds ? parseInt(str(sp.beds), 10) : undefined;
  const baths = sp.baths ? parseInt(str(sp.baths), 10) : undefined;
  const sort = (str(sp.sort) || "latest") as "latest" | "price_asc" | "price_desc";
  const page = sp.page ? parseInt(str(sp.page), 10) : 1;
  const amenities = sp.amenity
    ? Array.isArray(sp.amenity)
      ? sp.amenity
      : [sp.amenity]
    : [];

  const [{ listings, total, pages }, stats] = await Promise.all([
    getActiveListings({ q, type, county, minPrice, maxPrice, beds, baths, sort, page, amenities }),
    getSiteStats(),
  ]);

  const counties = KENYAN_COUNTIES;
  const hasFilters = Boolean(
    q || type || county || minPrice || maxPrice || beds || baths || amenities.length > 0
  );

  return (
    <div className="min-h-screen mb-12 bg-paper text-ink">
      {/* Header */}
      <section className="border-b border-line bg-surface/60 pt-24 pb-10 lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Home size={16} className="text-gold-ink" />
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted">
                  Property Listings
                </span>
              </div>
              <h1 className="font-serif text-4xl font-light leading-tight text-ink md:text-5xl">
                Find Your Perfect Space
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-medium text-gold-ink">
                    {total.toLocaleString("en-KE")}
                  </span>
                  <span className="font-sans text-sm text-ink-muted">
                    {total === 1 ? "property" : "properties"} available
                  </span>
                </div>
                <span className="h-6 w-px bg-line" />
                <div className="flex items-center gap-1.5 text-sm text-ink-muted">
                  <MapPin size={15} className="text-gold-ink" />
                  <span>Across {counties.length} counties</span>
                </div>
              </div>
            </div>

            {/* Dynamic summary pills */}
            <div className="flex flex-wrap gap-2.5">
              <div className="rounded-full border border-line bg-paper px-4 py-2 text-xs">
                <span className="text-ink-muted">Featured</span>
                <span className="ml-1.5 font-semibold text-gold-ink">
                  {(stats?.featuredListings ?? 0).toLocaleString("en-KE")}
                </span>
              </div>
              <div className="rounded-full border border-line bg-paper px-4 py-2 text-xs">
                <span className="text-ink-muted">Agents</span>
                <span className="ml-1.5 font-semibold text-ink">
                  {(stats?.agents ?? 0).toLocaleString("en-KE")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-start gap-8">
          <Suspense fallback={null}>
            <DesktopSidebar counties={counties} />
          </Suspense>

          <div className="min-w-0 flex-1">
            <Suspense fallback={null}>
              <PropertiesClient counties={counties} />
            </Suspense>

            {/* Active filter chips */}
            {hasFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Active:
                </span>
                {q && (
                  <Link
                    href={buildUrl(sp, { q: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="text-ink-muted">Search:</span>
                    <span className="font-medium">{q}</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {type && (
                  <Link
                    href={buildUrl(sp, { type: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="text-ink-muted">Type:</span>
                    <span className="font-medium">{type.replaceAll("_", " ")}</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {county && (
                  <Link
                    href={buildUrl(sp, { county: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="text-ink-muted">County:</span>
                    <span className="font-medium">{county}</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {(minPrice || maxPrice) && (
                  <Link
                    href={buildUrl(sp, { minPrice: null, maxPrice: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="text-ink-muted">Price:</span>
                    <span className="font-medium">
                      {minPrice ? `KES ${minPrice.toLocaleString("en-KE")}` : "Any"}
                      {" – "}
                      {maxPrice ? `KES ${maxPrice.toLocaleString("en-KE")}` : "Any"}
                    </span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {beds && (
                  <Link
                    href={buildUrl(sp, { beds: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="font-medium">{beds}+ beds</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {baths && (
                  <Link
                    href={buildUrl(sp, { baths: null })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="font-medium">{baths}+ baths</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                )}
                {amenities.map((a) => (
                  <Link
                    key={a}
                    href={buildUrl(sp, { amenity: amenities.filter((item) => item !== a) })}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink transition-colors hover:border-gold-ink"
                  >
                    <span className="font-medium">{a}</span>
                    <X size={12} className="text-ink-muted group-hover:text-gold-ink" />
                  </Link>
                ))}
                <Link
                  href="/properties"
                  className="ml-1 text-xs font-medium text-gold-ink hover:underline"
                >
                  Clear all
                </Link>
              </div>
            )}

            {/* 2 cols phone, 3 cols tablet/desktop, 4 cols 2xl */}
            {listings.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-line bg-surface px-6 py-20 text-center">
                <p className="font-serif text-3xl font-light text-ink">No properties found</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
                  Try widening your price range, clearing an amenity, or searching another county.
                </p>
                <Link
                  href="/properties"
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-gold px-5 text-xs font-semibold text-ink transition-colors hover:bg-gold-light"
                >
                  Reset filters
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
                {listings.map((listing) => (
                  <PropertyCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                {page > 1 && (
                  <Link
                    href={buildUrl(sp, { page: String(page - 1) })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-gold-ink"
                  >
                    <ChevronLeft size={14} /> Previous
                  </Link>
                )}

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                    let p: number;
                    if (pages <= 7) p = i + 1;
                    else if (page <= 4) p = i < 6 ? i + 1 : pages;
                    else if (page >= pages - 3) p = i === 0 ? 1 : pages - 6 + i;
                    else p = [1, page - 2, page - 1, page, page + 1, page + 2, pages][i];

                    const isCurrent = p === page;
                    return (
                      <Link
                        key={`${p}-${i}`}
                        href={buildUrl(sp, { page: String(p) })}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs transition-colors ${
                          isCurrent
                            ? "bg-gold font-semibold text-ink"
                            : "border border-line bg-surface text-ink-muted hover:border-gold-ink hover:text-ink"
                        }`}
                      >
                        {p}
                      </Link>
                    );
                  })}
                </div>

                {page < pages && (
                  <Link
                    href={buildUrl(sp, { page: String(page + 1) })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-gold-ink"
                  >
                    Next <ChevronRight size={14} />
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

