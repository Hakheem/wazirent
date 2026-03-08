"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const PROPERTY_TYPES = [
  { value: "", label: "All Types" },
  { value: "FOR_SALE", label: "For Sale" },
  { value: "FOR_RENT", label: "For Rent" },
  { value: "AIRBNB", label: "Airbnb" },
  { value: "SHORT_LET", label: "Short Let" },
  { value: "LEASE", label: "Lease" },
  { value: "LAND_FOR_SALE", label: "Land for Sale" },
  { value: "COMMERCIAL", label: "Commercial" },
];

const AMENITIES_LIST = [
  "Borehole",
  "Swimming Pool",
  "Gym",
  "Backup Generator",
  "CCTV",
  "High Speed Lifts",
  "Electric Fence",
  "Garden",
  "Parking",
  "Balcony",
];

export default function PropertiesClient({ total }: { total: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");

  const currentType = searchParams.get("type") || "";
  const currentSort = searchParams.get("sort") || "latest";

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "" || value === "all") params.delete(key);
      else params.set(key, value);
    });
    params.delete("page");
    router.push(`/properties?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4 ">
      {/* Search - Full width on mobile, flex-1 on desktop */}
      <form onSubmit={handleSearch} className="w-full lg:flex-1 relative">
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search by title, location, or description..."
          className="w-full h-12 pl-12 pr-4 bg-[#141414] border border-white/[0.06] rounded-md font-sans text-[14px] text-[#F0EDE6] placeholder:text-[#5A5750] focus:outline-none focus:border-[#C9A84C]/40 transition-colors"
        />
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5A5750]"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => {
              setSearchValue("");
              updateParams({ q: null });
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5A5750] hover:text-[#F0EDE6]"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* Filters container */}
      <div className="flex flex-col sm:flex-row lg:flex-row gap-2 w-full lg:w-auto">
        {/* Type filter - Full width on mobile */}

      <div className="flex flex-row items-center justify-between gap-2 w-full ">

        <div className="relative w-full sm:w-1/2 lg:w-[180px]">
          <select
            value={currentType}
            onChange={(e) => updateParams({ type: e.target.value || null })}
            className="w-full h-12 px-4 pr-10 bg-[#141414] border border-white/[0.06] rounded-[8px] font-sans text-[14px] text-[#F0EDE6] appearance-none cursor-pointer focus:outline-none focus:border-[#C9A84C]/40 transition-colors"
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value} className="bg-[#141414]">
                {t.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5750] pointer-events-none"
          />
        </div>

        {/* Sort filter - Full width on mobile */}
        <div className="relative w-full sm:w-1/2 lg:w-[180px]">
          <select
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="w-full h-12 px-4 pr-10 bg-[#141414] border border-white/[0.06] rounded-[8px] font-sans text-[14px] text-[#F0EDE6] appearance-none cursor-pointer focus:outline-none focus:border-[#C9A84C]/40 transition-colors"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="bg-[#141414]">
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5750] pointer-events-none"
          />
        </div>

      </div>

      </div>
    </div>
  );
}

// ─── Desktop Sidebar ──────────────────────────────────────────────────────────

export function DesktopSidebar({ counties }: { counties: string[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentCounty = searchParams.get("county") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentBeds = searchParams.get("beds") || "";
  const currentBaths = searchParams.get("baths") || "";
  const selectedAmenities = searchParams.getAll("amenity") || [];

  const BED_OPTIONS = ["", "1", "2", "3", "4", "5"].map((v) => ({
    value: v,
    label: v ? `${v}` : "Any",
  }));
  const BATH_OPTIONS = ["", "1", "2", "3", "4"].map((v) => ({
    value: v,
    label: v ? `${v}` : "Any",
  }));

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "" || value === "any") params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(`/properties?${params.toString()}`);
  };

  const updateAmenity = (amenity: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params.getAll("amenity");
    params.delete("amenity");
    (current.includes(amenity)
      ? current.filter((a) => a !== amenity)
      : [...current, amenity]
    ).forEach((a) => params.append("amenity", a));
    params.delete("page");
    router.push(`/properties?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/properties");
    setOpenDropdown(null);
  };

  const hasActiveFilters =
    currentCounty ||
    currentMinPrice ||
    currentMaxPrice ||
    currentBeds ||
    currentBaths ||
    selectedAmenities.length > 0;

  const dropdownButtonCls =
    "w-full flex items-center justify-between px-4 py-3 bg-[#1A1A1A] border border-white/[0.06] rounded-[8px] hover:border-[#C9A84C]/30 transition-colors";
  const dropdownPanelCls =
    "mt-2 bg-[#1A1A1A] border border-white/[0.06] rounded-[8px] p-2 max-h-60 overflow-y-auto custom-scrollbar";
  const numberInputCls =
    "w-full h-10 px-3 bg-[#1A1A1A] border border-white/[0.06] rounded-[6px] font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#5A5750] focus:outline-none focus:border-[#C9A84C]/40";

  return (
    <aside className="hidden lg:block w-72 shrink-0 sticky top-8">
      <div className="bg-[#141414] border border-white/[0.06] rounded-md p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-[20px] text-[#F0EDE6]">Filters</h3>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[11px] text-[#C9A84C] hover:text-[#E2C47A] uppercase tracking-wider"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="space-y-4" ref={dropdownRef}>
          {/* County */}
          <div>
            <button
              onClick={() =>
                setOpenDropdown(openDropdown === "county" ? null : "county")
              }
              className={dropdownButtonCls}
            >
              <span className="font-sans text-[13px] text-[#F0EDE6]">County</span>
              <div className="flex items-center gap-2">
                {currentCounty && (
                  <span className="text-[11px] text-[#C9A84C]">{currentCounty}</span>
                )}
                <ChevronDown
                  size={16}
                  className={`text-[#5A5750] transition-transform ${
                    openDropdown === "county" ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>
            <AnimatePresence>
              {openDropdown === "county" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={dropdownPanelCls}
                >
                  <button
                    onClick={() => {
                      updateFilter("county", "");
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-[6px] text-xs transition-colors ${
                      !currentCounty
                        ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                        : "text-[#8A8680] hover:text-[#F0EDE6] hover:bg-white/5"
                    }`}
                  >
                    All Counties
                  </button>
                  {counties.map((county) => (
                    <button
                      key={county}
                      onClick={() => {
                        updateFilter("county", county);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-[6px] text-xs transition-colors ${
                        currentCounty === county
                          ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                          : "text-[#8A8680] hover:text-[#F0EDE6] hover:bg-white/5"
                      }`}
                    >
                      {county}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Price Range */}
          <div>
            <h4 className="font-sans text-[12px] font-medium text-[#F0EDE6] mb-3">
              Price Range (KES)
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={currentMinPrice}
                onChange={(e) => updateFilter("minPrice", e.target.value)}
                className={numberInputCls}
              />
              <span className="text-[#5A5750]">-</span>
              <input
                type="number"
                placeholder="Max"
                value={currentMaxPrice}
                onChange={(e) => updateFilter("maxPrice", e.target.value)}
                className={numberInputCls}
              />
            </div>
          </div>

          {/* Beds */}
          <div>
            <h4 className="font-sans text-[12px] font-medium text-[#F0EDE6] mb-3">
              Bedrooms
            </h4>
            <div className="flex flex-wrap gap-2">
              {BED_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => updateFilter("beds", o.value)}
                  className={`px-4 py-2 rounded-[6px] text-xs font-medium transition-colors ${
                    currentBeds === o.value
                      ? "bg-[#C9A84C] text-[#0F0F0F]"
                      : "bg-[#1A1A1A] text-[#8A8680] hover:text-[#F0EDE6] hover:bg-white/10 border border-white/[0.06]"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* Baths */}
          <div>
            <h4 className="font-sans text-[12px] font-medium text-[#F0EDE6] mb-3">
              Bathrooms
            </h4>
            <div className="flex flex-wrap gap-2">
              {BATH_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => updateFilter("baths", o.value)}
                  className={`px-4 py-2 rounded-[6px] text-xs font-medium transition-colors ${
                    currentBaths === o.value
                      ? "bg-[#C9A84C] text-[#0F0F0F]"
                      : "bg-[#1A1A1A] text-[#8A8680] hover:text-[#F0EDE6] hover:bg-white/10 border border-white/[0.06]"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <button
              onClick={() =>
                setOpenDropdown(openDropdown === "amenities" ? null : "amenities")
              }
              className={dropdownButtonCls}
            >
              <span className="font-sans text-[13px] text-[#F0EDE6]">Amenities</span>
              <div className="flex items-center gap-2">
                {selectedAmenities.length > 0 && (
                  <span className="text-[11px] text-[#C9A84C]">
                    {selectedAmenities.length} selected
                  </span>
                )}
                <ChevronDown
                  size={16}
                  className={`text-[#5A5750] transition-transform ${
                    openDropdown === "amenities" ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>
            <AnimatePresence>
              {openDropdown === "amenities" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={dropdownPanelCls}
                >
                  {AMENITIES_LIST.map((amenity) => (
                    <button
                      key={amenity}
                      onClick={() => updateAmenity(amenity)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-xs transition-colors hover:bg-white/5"
                    >
                      <div
                        className={`w-4 h-4 rounded-sm border flex items-center justify-center ${
                          selectedAmenities.includes(amenity)
                            ? "bg-[#C9A84C] border-[#C9A84C]"
                            : "border-white/20"
                        }`}
                      >
                        {selectedAmenities.includes(amenity) && (
                          <Check size={10} className="text-black" />
                        )}
                      </div>
                      <span
                        className={
                          selectedAmenities.includes(amenity)
                            ? "text-[#C9A84C]"
                            : "text-[#8A8680]"
                        }
                      >
                        {amenity}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(201, 168, 76, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(201, 168, 76, 0.5);
        }
      `}</style>
    </aside>
  );
}


