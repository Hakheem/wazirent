"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SlidersHorizontal, Search, X, ChevronDown } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const LISTING_TYPES = [
  { value: "FOR_SALE",      label: "For Sale"    },
  { value: "FOR_RENT",      label: "For Rent"    },
  { value: "AIRBNB",        label: "Airbnb"      },
  { value: "SHORT_LET",     label: "Short Let"   },
  { value: "LEASE",         label: "Lease"       },
  { value: "LAND_FOR_SALE", label: "Land"        },
  { value: "COMMERCIAL",    label: "Commercial"  },
];

const AMENITIES_LIST = [
  "Borehole", "Swimming Pool", "Gym", "Backup Generator",
  "CCTV", "High Speed Lifts", "Electric Fence", "Garden",
  "Parking", "Balcony",
];

const KENYAN_COUNTIES = [
  "Baringo","Bomet","Bungoma","Busia","Elgeyo Marakwet","Embu","Garissa",
  "Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi",
  "Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos",
  "Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Muranga","Nairobi",
  "Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya",
  "Taita Taveta","Tana River","Tharaka Nithi","Trans Nzoia","Turkana",
  "Uasin Gishu","Vihiga","Wajir","West Pokot",
].sort();

const BED_OPTIONS  = [0, 1, 2, 3, 4, 5];
const BATH_OPTIONS = [0, 1, 2, 3];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [d, setD] = useState(value);
  useEffect(() => { const t = setTimeout(() => setD(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return d;
}

/** Rebuild URLSearchParams, handling multi-value amenity array and resetting page */
function buildParams(
  current: URLSearchParams,
  updates: Record<string, string | null | string[]>
): URLSearchParams {
  const p = new URLSearchParams(current.toString());
  Object.entries(updates).forEach(([k, v]) => {
    if (v === null || v === "") {
      p.delete(k);
    } else if (Array.isArray(v)) {
      p.delete(k);
      v.forEach((x) => p.append(k, x));
    } else {
      p.set(k, v);
    }
  });
  p.delete("page");
  return p;
}

// ─── Filter panel (used in both desktop sidebar and mobile sheet) ─────────────

function FilterPanel() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const push = useCallback(
    (updates: Record<string, string | null | string[]>) => {
      const p = buildParams(searchParams, updates);
      router.push(`${pathname}?${p.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const activeType      = searchParams.get("type")     ?? "";
  const activeCounty    = searchParams.get("county")   ?? "";
  const activeMinPrice  = searchParams.get("minPrice") ?? "";
  const activeMaxPrice  = searchParams.get("maxPrice") ?? "";
  const activeBeds      = searchParams.get("beds")     ?? "0";
  const activeBaths     = searchParams.get("baths")    ?? "0";
  const activeAmenities = searchParams.getAll("amenity");

  function toggleAmenity(a: string) {
    const next = activeAmenities.includes(a)
      ? activeAmenities.filter((x) => x !== a)
      : [...activeAmenities, a];
    push({ amenity: next });
  }

  const filterCount = [
    activeType, activeCounty, activeMinPrice, activeMaxPrice,
    parseInt(activeBeds)  > 0 ? "y" : "",
    parseInt(activeBaths) > 0 ? "y" : "",
    ...activeAmenities,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-6">

      {/* Active count + clear */}
      {filterCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="font-sans text-[12px] text-[#8A8680]">
            {filterCount} filter{filterCount !== 1 ? "s" : ""} active
          </span>
          <button
            onClick={() => router.push(pathname, { scroll: false })}
            className="font-sans text-[11px] text-[#C9A84C] hover:text-[#E2C47A]
                       bg-transparent border-none cursor-pointer transition-colors">
            Clear all
          </button>
        </div>
      )}

      {/* Listing type */}
      <div className="space-y-2.5">
        <p className={S.label}>Listing type</p>
        <div className="flex flex-wrap gap-1.5">
          {LISTING_TYPES.map(({ value, label }) => (
            <button key={value} type="button"
              onClick={() => push({ type: activeType === value ? null : value })}
              className={S.chip(activeType === value)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* County */}
      <div className="space-y-2.5">
        <p className={S.label}>County</p>
        <div className="relative">
          <select value={activeCounty}
            onChange={(e) => push({ county: e.target.value || null })}
            className={S.select} style={{ WebkitAppearance: "none" }}>
            <option value="">All counties</option>
            {KENYAN_COUNTIES.map((c) => (
              <option key={c} value={c} style={{ backgroundColor: "#1A1A1A" }}>{c}</option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5750] pointer-events-none" />
        </div>
      </div>

      {/* Price */}
      <div className="space-y-2.5">
        <p className={S.label}>Price (KES)</p>
        <div className="flex items-center gap-2">
          <Input type="number" placeholder="Min" value={activeMinPrice}
            onChange={(e) => push({ minPrice: e.target.value || null })}
            className={S.input} />
          <span className="text-[#3A3A3A] shrink-0">—</span>
          <Input type="number" placeholder="Max" value={activeMaxPrice}
            onChange={(e) => push({ maxPrice: e.target.value || null })}
            className={S.input} />
        </div>
      </div>

      {/* Beds */}
      <div className="space-y-2.5">
        <p className={S.label}>Bedrooms</p>
        <div className="flex gap-1.5">
          {BED_OPTIONS.map((n) => (
            <button key={n} type="button"
              onClick={() => push({ beds: n === 0 ? null : String(n) })}
              className={`${S.chipSm(parseInt(activeBeds) === n)} flex-1`}>
              {n === 0 ? "Any" : `${n}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Baths */}
      <div className="space-y-2.5">
        <p className={S.label}>Bathrooms</p>
        <div className="flex gap-1.5">
          {BATH_OPTIONS.map((n) => (
            <button key={n} type="button"
              onClick={() => push({ baths: n === 0 ? null : String(n) })}
              className={`${S.chipSm(parseInt(activeBaths) === n)} flex-1`}>
              {n === 0 ? "Any" : `${n}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2.5">
        <p className={S.label}>Amenities</p>
        <div className="flex flex-wrap gap-1.5">
          {AMENITIES_LIST.map((a) => (
            <button key={a} type="button"
              onClick={() => toggleAmenity(a)}
              className={S.chip(activeAmenities.includes(a))}>
              {a}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

// ─── Desktop sticky sidebar ───────────────────────────────────────────────────

export function DesktopSidebar() {
  return (
    <aside className="hidden lg:flex flex-col gap-5 w-56 shrink-0 self-start sticky top-8">
      <p className="font-serif text-[18px] font-light text-[#F0EDE6]">Filters</p>
      <FilterPanel />
    </aside>
  );
}

// ─── Search bar + sort (inline) + mobile sheet ────────────────────────────────

export default function PropertiesClient({ total }: { total: number }) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ]  = useState(searchParams.get("q") ?? "");
  const debounced  = useDebounce(q, 380);

  // Sync debounced search → URL (only fires at 0 or 3+)
  useEffect(() => {
    if (debounced.length > 0 && debounced.length < 3) return;
    const p = buildParams(searchParams, { q: debounced || null });
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const activeSort = searchParams.get("sort") ?? "latest";

  const activeAmenities = searchParams.getAll("amenity");
  const activeType      = searchParams.get("type")     ?? "";
  const activeCounty    = searchParams.get("county")   ?? "";
  const activeMinPrice  = searchParams.get("minPrice") ?? "";
  const activeMaxPrice  = searchParams.get("maxPrice") ?? "";
  const activeBeds      = searchParams.get("beds")     ?? "0";
  const activeBaths     = searchParams.get("baths")    ?? "0";

  const filterCount = [
    activeType, activeCounty, activeMinPrice, activeMaxPrice,
    parseInt(activeBeds)  > 0 ? "y" : "",
    parseInt(activeBaths) > 0 ? "y" : "",
    ...activeAmenities,
  ].filter(Boolean).length;

  function pushSort(sort: string) {
    const p = buildParams(searchParams, { sort });
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  }

  return (
    // search + sort on one row, mobile filter button at right
    <div className="flex items-center gap-2 mb-6">

      {/* Search — grows to fill space */}
      <div className="relative flex-1">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3A3A3A] pointer-events-none" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, city, county…"
          className="w-full h-11 pl-10 pr-9 bg-[#141414] border border-white/[0.07] rounded-[6px]
                     font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]
                     focus:outline-none focus:border-[rgba(201,168,76,0.3)] transition-colors"
        />
        {q && (
          <button onClick={() => setQ("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A3A3A]
                       hover:text-[#8A8680] cursor-pointer bg-transparent border-none p-0">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Sort — fixed width, sits right of search */}
      <div className="relative shrink-0">
        <select
          value={activeSort}
          onChange={(e) => pushSort(e.target.value)}
          className="h-11 pl-3 pr-8 bg-[#141414] border border-white/[0.07] rounded-[6px]
                     font-sans text-[13px] text-[#F0EDE6] focus:outline-none
                     focus:border-[rgba(201,168,76,0.3)] cursor-pointer appearance-none"
        >
          <option value="latest">Latest</option>
          <option value="price_asc">Price ↑</option>
          <option value="price_desc">Price ↓</option>
        </select>
        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A5750] pointer-events-none" />
      </div>

      {/* Mobile filter sheet — only visible below lg */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm"
            className="lg:hidden h-11 px-3 border-white/[0.08] bg-[#141414] text-[#8A8680]
                       hover:border-white/20 hover:text-[#F0EDE6] gap-2 shrink-0">
            <SlidersHorizontal size={14} />
            {filterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#C9A84C] text-[#0F0F0F] text-[9px]
                               font-bold flex items-center justify-center leading-none">
                {filterCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left"
          className="w-[290px] bg-[#0C0C0C] border-r border-white/[0.06] p-6 overflow-y-auto">
          <p className="font-serif text-[18px] font-light text-[#F0EDE6] mb-6">Filters</p>
          <FilterPanel />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ─── Style tokens ─────────────────────────────────────────────────────────────

const S = {
  label:  "font-sans text-[10px] tracking-[0.1em] uppercase text-[#5A5750] font-medium",
  input:  "h-9 bg-[#1A1A1A] border-white/[0.07] text-[#F0EDE6] font-sans text-[12px] placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.3)] focus:ring-0 rounded-[4px]",
  select: "h-9 px-3 pr-8 bg-[#1A1A1A] border border-white/[0.07] text-[#F0EDE6] font-sans text-[12px] rounded-[4px] focus:outline-none focus:border-[rgba(201,168,76,0.3)] cursor-pointer w-full",
  chip:   (active: boolean) => `px-2.5 py-1 rounded-[4px] font-sans text-[11px] border transition-all duration-150 cursor-pointer ${
    active
      ? "border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.08)] text-[#C9A84C]"
      : "border-white/[0.07] bg-transparent text-[#5A5750] hover:text-[#8A8680] hover:border-white/20"
  }`,
  chipSm: (active: boolean) => `py-1.5 rounded-[4px] font-sans text-[11px] border transition-all duration-150 cursor-pointer text-center ${
    active
      ? "border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.08)] text-[#C9A84C]"
      : "border-white/[0.07] bg-transparent text-[#5A5750] hover:text-[#8A8680] hover:border-white/20"
  }`,
};

