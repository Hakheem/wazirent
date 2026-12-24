"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, ChevronDown, X, Check, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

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

const BED_OPTIONS = ["", "1", "2", "3", "4", "5"];
const BATH_OPTIONS = ["", "1", "2", "3", "4"];

function SearchInput({
  initialQuery,
  onSubmitQuery,
  onClearQuery,
}: {
  initialQuery: string;
  onSubmitQuery: (q: string) => void;
  onClearQuery: () => void;
}) {
  const [searchValue, setSearchValue] = useState(initialQuery);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmitQuery(searchValue.trim());
      }}
      className="relative w-full lg:flex-1"
    >
      <Search
        size={17}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"
      />
      <input
        type="text"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        placeholder="Search by title, neighbourhood, or keyword..."
        className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-10 font-sans text-sm text-ink placeholder:text-ink-muted focus:border-gold-ink focus:outline-none"
      />
      {searchValue && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setSearchValue("");
            onClearQuery();
          }}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
        >
          <X size={15} />
        </button>
      )}
    </form>
  );
}

export default function PropertiesClient({ counties }: { counties: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") || "";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [draftCounty, setDraftCounty] = useState("");
  const [draftMinPrice, setDraftMinPrice] = useState("");
  const [draftMaxPrice, setDraftMaxPrice] = useState("");
  const [draftBeds, setDraftBeds] = useState("");
  const [draftBaths, setDraftBaths] = useState("");
  const [draftAmenities, setDraftAmenities] = useState<string[]>([]);

  const currentType = searchParams.get("type") || "";
  const currentSort = searchParams.get("sort") || "latest";

  const activeFilterCount = [
    searchParams.get("county"),
    searchParams.get("minPrice"),
    searchParams.get("maxPrice"),
    searchParams.get("beds"),
    searchParams.get("baths"),
    ...searchParams.getAll("amenity"),
  ].filter(Boolean).length;

  function openDrawer() {
    setDraftCounty(searchParams.get("county") || "");
    setDraftMinPrice(searchParams.get("minPrice") || "");
    setDraftMaxPrice(searchParams.get("maxPrice") || "");
    setDraftBeds(searchParams.get("beds") || "");
    setDraftBaths(searchParams.get("baths") || "");
    setDraftAmenities(searchParams.getAll("amenity") || []);
    setDrawerOpen(true);
  }

  function applyDrawerFilters() {
    const params = new URLSearchParams(searchParams.toString());
    const setOrDelete = (key: string, val: string) => {
      if (!val || val === "any") params.delete(key);
      else params.set(key, val);
    };
    setOrDelete("county", draftCounty);
    setOrDelete("minPrice", draftMinPrice);
    setOrDelete("maxPrice", draftMaxPrice);
    setOrDelete("beds", draftBeds);
    setOrDelete("baths", draftBaths);
    params.delete("amenity");
    draftAmenities.forEach((a) => params.append("amenity", a));
    params.delete("page");
    setDrawerOpen(false);
    router.push(`/properties?${params.toString()}`);
  }

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    });
    params.delete("page");
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          key={urlQuery}
          initialQuery={urlQuery}
          onSubmitQuery={(q) => updateParams({ q: q || null })}
          onClearQuery={() => updateParams({ q: null })}
        />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-gold-ink lg:hidden"
          >
            <SlidersHorizontal size={15} className="text-gold-ink" />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-ink">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative sm:w-44">
            <select
              aria-label="Property type"
              value={currentType}
              onChange={(e) => updateParams({ type: e.target.value || null })}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-line bg-surface pl-4 pr-9 text-sm text-ink focus:border-gold-ink focus:outline-none"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>

          <div className="relative col-span-2 sm:col-span-1 sm:w-44">
            <select
              aria-label="Sort properties"
              value={currentSort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-line bg-surface pl-4 pr-9 text-sm text-ink focus:border-gold-ink focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="flex h-full w-full max-w-md flex-col bg-paper text-ink shadow-lift"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-serif text-2xl font-normal">Filters</h2>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    County
                  </label>
                  <select
                    value={draftCounty}
                    onChange={(e) => setDraftCounty(e.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold-ink focus:outline-none"
                  >
                    <option value="">All Counties</option>
                    {counties.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Price Range (KES)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="number"
                      placeholder="Min"
                      value={draftMinPrice}
                      onChange={(e) => setDraftMinPrice(e.target.value)}
                      className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold-ink focus:outline-none"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={draftMaxPrice}
                      onChange={(e) => setDraftMaxPrice(e.target.value)}
                      className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold-ink focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Bedrooms
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BED_OPTIONS.map((v) => (
                      <button
                        key={v || "any"}
                        type="button"
                        onClick={() => setDraftBeds(v)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                          draftBeds === v
                            ? "bg-gold text-ink"
                            : "border border-line bg-surface text-ink-muted hover:text-ink"
                        }`}
                      >
                        {v ? `${v}+` : "Any"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Bathrooms
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BATH_OPTIONS.map((v) => (
                      <button
                        key={v || "any"}
                        type="button"
                        onClick={() => setDraftBaths(v)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                          draftBaths === v
                            ? "bg-gold text-ink"
                            : "border border-line bg-surface text-ink-muted hover:text-ink"
                        }`}
                      >
                        {v ? `${v}+` : "Any"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Amenities
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {AMENITIES_LIST.map((amenity) => {
                      const active = draftAmenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() =>
                            setDraftAmenities((prev) =>
                              prev.includes(amenity)
                                ? prev.filter((a) => a !== amenity)
                                : [...prev, amenity]
                            )
                          }
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? "border-gold-ink bg-gold-soft font-medium text-ink"
                              : "border-line bg-surface text-ink-muted"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-xs border ${
                              active ? "border-gold-ink bg-gold text-ink" : "border-line"
                            }`}
                          >
                            {active && <Check size={11} />}
                          </span>
                          <span className="truncate">{amenity}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-line bg-surface px-5 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setDraftCounty("");
                    setDraftMinPrice("");
                    setDraftMaxPrice("");
                    setDraftBeds("");
                    setDraftBaths("");
                    setDraftAmenities([]);
                  }}
                  className="h-11 rounded-xl border border-line px-4 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={applyDrawerFilters}
                  className="h-11 flex-1 rounded-xl bg-gold text-sm font-semibold text-ink hover:bg-gold-light"
                >
                  Apply filters
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function DesktopSidebar({ counties }: { counties: string[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentCounty = searchParams.get("county") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentBeds = searchParams.get("beds") || "";
  const currentBaths = searchParams.get("baths") || "";
  const selectedAmenities = searchParams.getAll("amenity") || [];

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "any") params.delete(key);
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

  const hasActiveFilters = Boolean(
    currentCounty ||
      currentMinPrice ||
      currentMaxPrice ||
      currentBeds ||
      currentBaths ||
      selectedAmenities.length > 0
  );

  return (
    <aside className="sticky top-24 hidden w-64 shrink-0 lg:block xl:w-72">
      <div className="space-y-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-normal text-ink">Filters</h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => router.push("/properties")}
              className="text-xs font-medium text-gold-ink hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        {/* County */}
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            County
          </label>
          <div className="relative">
            <select
              value={currentCounty}
              onChange={(e) => updateFilter("county", e.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-line bg-paper px-3 pr-8 text-xs text-ink focus:border-gold-ink focus:outline-none"
            >
              <option value="">All Counties</option>
              {counties.map((county) => (
                <option key={county} value={county}>
                  {county}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>
        </div>

        {/* Price range */}
        <div>
          <h3 className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Price Range (KES)
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Min"
              value={currentMinPrice}
              onChange={(e) => updateFilter("minPrice", e.target.value)}
              className="h-10 rounded-lg border border-line bg-paper px-3 text-xs text-ink placeholder:text-ink-muted focus:border-gold-ink focus:outline-none"
            />
            <input
              type="number"
              placeholder="Max"
              value={currentMaxPrice}
              onChange={(e) => updateFilter("maxPrice", e.target.value)}
              className="h-10 rounded-lg border border-line bg-paper px-3 text-xs text-ink placeholder:text-ink-muted focus:border-gold-ink focus:outline-none"
            />
          </div>
        </div>

        {/* Bedrooms */}
        <div>
          <h3 className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Bedrooms
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {BED_OPTIONS.map((v) => (
              <button
                key={v || "any"}
                type="button"
                onClick={() => updateFilter("beds", v)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  currentBeds === v
                    ? "bg-gold text-ink"
                    : "border border-line bg-paper text-ink-muted hover:text-ink"
                }`}
              >
                {v ? `${v}+` : "Any"}
              </button>
            ))}
          </div>
        </div>

        {/* Bathrooms */}
        <div>
          <h3 className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Bathrooms
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {BATH_OPTIONS.map((v) => (
              <button
                key={v || "any"}
                type="button"
                onClick={() => updateFilter("baths", v)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  currentBaths === v
                    ? "bg-gold text-ink"
                    : "border border-line bg-paper text-ink-muted hover:text-ink"
                }`}
              >
                {v ? `${v}+` : "Any"}
              </button>
            ))}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <h3 className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Amenities
          </h3>
          <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
            {AMENITIES_LIST.map((amenity) => {
              const checked = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => updateAmenity(amenity)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors hover:bg-paper"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-xs border ${
                      checked ? "border-gold-ink bg-gold text-ink" : "border-line"
                    }`}
                  >
                    {checked && <Check size={10} />}
                  </span>
                  <span className={checked ? "font-medium text-ink" : "text-ink-muted"}>
                    {amenity}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}

