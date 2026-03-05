import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getActiveListings } from "@/actions/listing";
import PropertiesClient, { DesktopSidebar } from "./_components/PropertiesClient";
import PropertyCard from "@/components/general/PropertyCard";

// Next 15 — searchParams is a Promise
type SP = Promise<{ [key: string]: string | string[] | undefined }>;

function str(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : Array.isArray(v) ? v[0] : "";
}

function buildUrl(
  params: { [key: string]: string | string[] | undefined },
  overrides: Record<string, string | null>
): string {
  const p = new URLSearchParams();
  const merged = { ...params, ...overrides };
  Object.entries(merged).forEach(([k, v]) => {
    if (!v || v === "0") return;
    if (Array.isArray(v)) v.forEach((x) => p.append(k, x));
    else p.set(k, v);
  });
  return `/properties?${p.toString()}`;
}

export default async function PropertiesPage({ searchParams }: { searchParams: SP }) {
  // ── Await the promise (Next 15 requirement) ─────────────────────────────────
  const sp = await searchParams;

  const q        = str(sp.q);
  const type     = str(sp.type);
  const county   = str(sp.county);
  const minPrice = sp.minPrice ? parseInt(str(sp.minPrice)) : undefined;
  const maxPrice = sp.maxPrice ? parseInt(str(sp.maxPrice)) : undefined;
  const beds     = sp.beds    ? parseInt(str(sp.beds))      : undefined;
  const baths    = sp.baths   ? parseInt(str(sp.baths))     : undefined;
  const sort     = (str(sp.sort) || "latest") as "latest" | "price_asc" | "price_desc";
  const page     = sp.page    ? parseInt(str(sp.page))      : 1;

  // amenity can be multi-value: ?amenity=Gym&amenity=Parking
  const amenities = sp.amenity
    ? Array.isArray(sp.amenity) ? sp.amenity : [sp.amenity]
    : [];

  const { listings, total, pages } = await getActiveListings({
    q, type, county, minPrice, maxPrice, beds, baths, sort, page, amenities,
  });

  return (
    <div className="min-h-screen bg-[#0F0F0F]">

      {/* Header */}
      <div className="bg-[#0C0C0C] border-b border-white/[0.06] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-[40px] font-light text-[#F0EDE6] mb-1 leading-tight">
            Properties
          </h1>
          <p className="font-sans text-[13px] text-[#5A5750]">
            {total.toLocaleString()} {total === 1 ? "property" : "properties"} available across Kenya
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-8 items-start">

          {/* Sticky desktop sidebar */}
          <Suspense fallback={null}>
            <DesktopSidebar />
          </Suspense>

          {/* Main */}
          <div className="flex-1 min-w-0">

            {/* Search + sort bar */}
            <Suspense fallback={null}>
              <PropertiesClient total={total} />
            </Suspense>

            {/* Empty state */}
            {listings.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-serif text-[28px] font-light text-[#5A5750] mb-2">
                  No properties found
                </p>
                <p className="font-sans text-[13px] text-[#3A3A3A] mb-6">
                  Try adjusting your filters or search term
                </p>
                <Link href="/properties"
                  className="font-sans text-[12px] text-[#C9A84C] hover:text-[#E2C47A]
                             transition-colors no-underline cursor-pointer">
                  Clear all filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
                {listings.map((listing) => (
                  <PropertyCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                {page > 1 && (
                  <Link href={buildUrl(sp, { page: String(page - 1) })}
                    className="flex items-center gap-1.5 h-10 px-4 rounded-[5px] font-sans text-[12px]
                               font-medium text-[#8A8680] bg-[#141414] border border-white/[0.07]
                               hover:border-white/20 hover:text-[#F0EDE6] no-underline transition-all cursor-pointer">
                    <ChevronLeft size={14} /> Previous
                  </Link>
                )}

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                    let p: number;
                    if (pages <= 7)         p = i + 1;
                    else if (page <= 4)     p = i < 6 ? i + 1 : pages;
                    else if (page >= pages - 3) p = i === 0 ? 1 : pages - 6 + i;
                    else { const m = [1, page-2, page-1, page, page+1, page+2, pages]; p = m[i]; }
                    const isCurrent = p === page;
                    return (
                      <Link key={`${p}-${i}`} href={buildUrl(sp, { page: String(p) })}
                        className={`w-9 h-9 rounded-[5px] flex items-center justify-center
                                   font-sans text-[12px] no-underline transition-all cursor-pointer
                                   ${isCurrent
                                     ? "bg-[#C9A84C] text-[#0F0F0F] font-semibold"
                                     : "bg-[#141414] border border-white/[0.07] text-[#8A8680] hover:border-white/20 hover:text-[#F0EDE6]"
                                   }`}>
                        {p}
                      </Link>
                    );
                  })}
                </div>

                {page < pages && (
                  <Link href={buildUrl(sp, { page: String(page + 1) })}
                    className="flex items-center gap-1.5 h-10 px-4 rounded-[5px] font-sans text-[12px]
                               font-medium text-[#8A8680] bg-[#141414] border border-white/[0.07]
                               hover:border-white/20 hover:text-[#F0EDE6] no-underline transition-all cursor-pointer">
                    Next <ChevronRight size={14} />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

