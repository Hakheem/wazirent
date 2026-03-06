import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Home, MapPin, X } from "lucide-react";
import { getActiveListings } from "@/actions/listing";
import PropertiesClient, { DesktopSidebar } from "./_components/PropertiesClient";
import PropertyCard from "@/components/general/PropertyCard";
import { KENYAN_COUNTIES } from "@/lib/constants";

// Next 15 — searchParams is a Promise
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
    if (k in overrides) return;
    if (!v) return;
    if (Array.isArray(v)) v.forEach((x) => { if (x) p.append(k, x); });
    else if (v !== "0") p.set(k, v);
  });
  Object.entries(overrides).forEach(([k, v]) => {
    p.delete(k); 
    if (!v) return;
    if (Array.isArray(v)) v.forEach((x) => { if (x) p.append(k, x); });
    else if (v !== "0") p.set(k, v);
  });
  return `/properties?${p.toString()}`;
}

export default async function PropertiesPage({ searchParams }: { searchParams: SP }) {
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

  // Just pass the counties array - no random counts needed
  const counties = KENYAN_COUNTIES;

  return (
    <div className="min-h-screen bg-[#0F0F0F]">

      {/*  Header */}
      <div className="bg-gradient-to-b from-[#0C0C0C] to-[#0A0A0A] border-b border-white/[0.06] pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Home size={20} className="text-[#C9A84C]" />
                <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#5A5750]">
                  PROPERTY LISTINGS
                </span>
              </div>
              <h1 className="font-serif text-[44px] md:text-[52px] font-light text-[#F0EDE6] leading-tight">
                Find Your Perfect Space
              </h1>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-[32px] font-light text-[#C9A84C]">
                    {total.toLocaleString()}
                  </span>
                  <span className="font-sans text-[13px] text-[#5A5750]">
                    {total === 1 ? "property" : "properties"} available
                  </span>
                </div>
                <div className="w-px h-8 bg-white/[0.06]" />
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#5A5750]" />
                  <span className="font-sans text-[13px] text-[#8A8680]">
                    Across {counties.length} counties
                  </span>
                </div>
              </div>
            </div>
            
            {/* Quick stats pills */}
            <div className="flex flex-wrap gap-2">
              {/* <div className="px-4 py-2 bg-[#141414] border border-white/[0.06] rounded-md">
                <span className="font-sans text-[11px] text-[#8A8680]">Avg. Price </span>
                <span className="font-sans text-[12px] font-medium text-[#F0EDE6] ml-1">
                  KES 4.2M
                </span>
              </div> */}
              <div className="px-4 py-2 bg-[#141414] border border-white/[0.06] rounded-md">
                <span className="font-sans text-[11px] text-[#8A8680]">New Today </span>
                {/* <span className="font-sans text-[12px] font-medium text-[#F0EDE6] ml-1">
                  12
                </span> */}
              </div>
              <div className="px-4 py-2 bg-[#141414] border border-white/[0.06] rounded-md">
                <span className="font-sans text-[11px] text-[#8A8680]">Featured Listings </span>
                {/* <span className="font-sans text-[12px] font-medium text-[#C9A84C] ml-1">
                  8
                </span> */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-8 items-start">

          {/* Sticky desktop sidebar with all filters */}
          <Suspense fallback={null}>
            <DesktopSidebar counties={counties} />
          </Suspense>

          {/* Main */}
          <div className="flex-1 min-w-0">

            {/* Search + Type + Sort bar - only this row */}
            <Suspense fallback={null}>
              <PropertiesClient total={total} />
            </Suspense>

            {/* Active filters display */}
            {(type || county || minPrice || maxPrice || beds || baths || amenities.length > 0) && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-sans text-[10px] uppercase tracking-wider text-[#5A5750]">
                  Active filters:
                </span>
                {type && (
                  <Link href={buildUrl(sp, { type: "all" })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">Type:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">{type}</span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                )}
                {county && (
                  <Link href={buildUrl(sp, { county: "all" })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">County:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">{county}</span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                )}
                {(minPrice || maxPrice) && (
                  <Link href={buildUrl(sp, { minPrice: "all", maxPrice: "all" })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">Price:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">
                      {minPrice ? `KES ${minPrice.toLocaleString()}` : ""}
                      {minPrice && maxPrice ? " - " : ""}
                      {maxPrice ? `KES ${maxPrice.toLocaleString()}` : ""}
                    </span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                )}
                {beds && (
                  <Link href={buildUrl(sp, { beds: "all" })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">Beds:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">{beds}+</span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                )}
                {baths && (
                  <Link href={buildUrl(sp, { baths: "all" })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">Baths:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">{baths}+</span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                )}
                {amenities.length > 0 && amenities.map(a => (
                  <Link key={a} href={buildUrl(sp, { amenity: amenities.filter(am => am !== a) })} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] border border-white/[0.06] rounded-full
                               hover:border-[#C9A84C]/30 transition-colors group">
                    <span className="font-sans text-[11px] text-[#8A8680]">Amenity:</span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6]">{a}</span>
                    <X size={12} className="text-[#5A5750] group-hover:text-[#C9A84C] ml-1" />
                  </Link>
                ))}
                <Link href="/properties" 
                  className="font-sans text-[10px] uppercase tracking-wider text-[#C9A84C] hover:text-[#E2C47A] 
                             transition-colors ml-2">
                  Clear all
                </Link>
              </div>
            )}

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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 mt-6">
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

