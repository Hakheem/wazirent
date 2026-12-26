"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createListing, updateListing, deleteListing } from "@/actions/listing";
import { initializeFeaturedPayment } from "@/actions/featured";
import { FEATURED_PRICE_KES } from "@/lib/featured-config";
import { uploadImageAction } from "@/actions/upload";
import { KENYAN_COUNTIES, EASE } from "@/lib/constants";
import {
  ImagePlus,
  Loader2,
  AlertCircle,
  X,
  Trash2,
  Star,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const LISTING_TYPES = [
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ListingForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [details, setDetails] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    type: initialData?.type || "",
    price: initialData?.price ? Number(initialData.price).toString() : "",
  });

  const [location, setLocation] = useState({
    address: initialData?.address || "",
    city: initialData?.city || "",
    county: initialData?.county || "",
  });

  const [features, setFeatures] = useState({
    beds: initialData?.beds?.toString() || "",
    baths: initialData?.baths?.toString() || "",
    sizeSqm: initialData?.sizeSqm?.toString() || "",
    amenities: (initialData?.amenities as string[]) || [],
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [photos, setPhotos] = useState<any[]>(
    initialData?.images?.map((url: string) => ({ preview: url, url, uploading: false })) || [],
  );

  const isFeatured =
    initialData?.featuredUntil && new Date(initialData.featuredUntil) > new Date();

  async function handleConfirmDelete() {
    setLoading(true);
    const res = await deleteListing(initialData.id);
    if (res.ok) {
      setDeleteDialogOpen(false);
      router.push("/dashboard/listings");
    } else {
      setError(res.error);
      setLoading(false);
      setDeleteDialogOpen(false);
    }
  }

  async function handleFeature() {
    setLoading(true);
    setError("");
    const res = await initializeFeaturedPayment(initialData.id);
    if (!res.ok) {
      setError(res.error);
      setLoading(false);
      return;
    }
    window.location.href = res.url;
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newPhotos = files.map((f) => ({
      preview: URL.createObjectURL(f),
      uploading: true,
      url: null,
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);

    for (let i = 0; i < files.length; i++) {
      const formData = new FormData();
      formData.append("file", files[i]);
      const res = await uploadImageAction(formData, "listings");

      setPhotos((prev) => {
        const updated = [...prev];
        const targetIdx = updated.length - files.length + i;
        if (res.ok && "url" in res) {
          updated[targetIdx] = { ...updated[targetIdx], uploading: false, url: res.url };
        } else {
          updated.splice(targetIdx, 1);
        }
        return updated;
      });
    }
  }

  async function onSubmit() {
    setSaving(true);
    setError("");
    setFieldErrors({});
    const payload = {
      ...details,
      ...location,
      ...features,
      price: parseFloat(details.price.replace(/,/g, "")),
      beds: features.beds ? parseInt(features.beds) : null,
      baths: features.baths ? parseInt(features.baths) : null,
      sizeSqm: features.sizeSqm ? parseInt(features.sizeSqm) : null,
      images: photos.map((p) => p.url).filter(Boolean),
    };
    const ok = validateStep3();
    if (!ok) {
      setSaving(false);
      return;
    }

    const res = initialData
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await updateListing(initialData.id, payload as any)
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await createListing(payload as any);

    if (res.ok) {
      router.push("/dashboard/listings");
      router.refresh();
    } else {
      setError(res.error);
      setSaving(false);
    }
  }

  function validateStep0() {
    const errs: Record<string, string> = {};
    if (!details.title || details.title.trim().length < 5)
      errs.title = "Title must be at least 5 characters.";
    if (!details.type) errs.type = "Please select a property type.";
    if (!details.price || Number(details.price) <= 0) errs.price = "Enter a valid price.";
    if (!details.description || details.description.trim().length < 20)
      errs.description = "Description must be at least 20 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep1() {
    const errs: Record<string, string> = {};
    if (!location.county) errs.county = "Please select a county.";
    if (!location.city || location.city.trim().length < 2) errs.city = "Enter a city.";
    if (!location.address || location.address.trim().length < 5)
      errs.address = "Enter the full address.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep2() {
    const errs: Record<string, string> = {};
    if (features.beds && isNaN(Number(features.beds))) errs.beds = "Must be a number.";
    if (features.baths && isNaN(Number(features.baths))) errs.baths = "Must be a number.";
    if (features.sizeSqm && isNaN(Number(features.sizeSqm))) errs.sizeSqm = "Must be a number.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep3() {
    const errs: Record<string, string> = {};
    if (!photos || photos.filter((p) => p.url).length === 0)
      errs.photos = "Please upload at least one photo.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  if (loading && !error) {
    return (
      <div className="mx-auto w-full max-w-4xl pb-20">
        <div className="mb-12 flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 bg-line/60" />
            <Skeleton className="mt-2 h-4 w-24 bg-line/60" />
          </div>
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((s) => (
              <Skeleton key={s} className="h-1 w-8 rounded-full bg-line/60" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-12 w-full rounded-lg bg-line/60" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-12 rounded-lg bg-line/60" />
            <Skeleton className="h-12 rounded-lg bg-line/60" />
          </div>
          <Skeleton className="h-40 w-full rounded-lg bg-line/60" />
          <Skeleton className="h-12 w-full rounded-lg bg-line/60" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl pb-20">
      {/* Progress Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-[28px] font-normal text-ink">
            {initialData ? "Edit Listing" : "New Listing"}
          </h1>
          <p className="mt-1 text-[13px] text-ink-muted">Step {step + 1} of 4</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 w-8 rounded-full transition-colors duration-500 ${
                step >= s ? "bg-gold-ink" : "bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-600/25 bg-red-600/10 p-4 text-red-700">
          <AlertCircle size={16} className="shrink-0" />
          <p className="text-xs">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto cursor-pointer opacity-70 hover:opacity-100"
            aria-label="Dismiss error"
          >
            <X size={13} />
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
        <AnimatePresence mode="wait">
          {/* Step 0 — Details */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ ease: EASE }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                  Title
                </Label>
                <Input
                  value={details.title}
                  onChange={(e) => setDetails({ ...details, title: e.target.value })}
                  placeholder="e.g. Modern 3 Bedroom Apartment"
                  className="h-12 border-field bg-paper text-ink placeholder:text-ink-muted focus:border-gold-ink"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.title}</p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                    Property Type
                  </Label>
                  <select
                    value={details.type}
                    onChange={(e) => setDetails({ ...details, type: e.target.value })}
                    className="h-12 w-full rounded-lg border border-field bg-paper px-4 text-sm text-ink outline-none focus:border-gold-ink"
                  >
                    <option value="">Select Type</option>
                    {LISTING_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.type && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.type}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                    Price (KES)
                  </Label>
                  <Input
                    type="number"
                    value={details.price}
                    onChange={(e) => setDetails({ ...details, price: e.target.value })}
                    placeholder="50000"
                    className="h-12 border-field bg-paper text-ink placeholder:text-ink-muted focus:border-gold-ink"
                  />
                  {fieldErrors.price && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.price}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                  Description
                </Label>
                <Textarea
                  value={details.description}
                  onChange={(e) => setDetails({ ...details, description: e.target.value })}
                  className="min-h-[150px] border-field bg-paper text-ink placeholder:text-ink-muted focus:border-gold-ink"
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.description}</p>
                )}
              </div>
              <Button
                onClick={() => {
                  if (validateStep0()) setStep(1);
                }}
                className="h-12 w-full bg-gold font-semibold text-ink hover:bg-gold-light"
              >
                Next: Location
              </Button>
            </motion.div>
          )}

          {/* Step 1 — Location */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ ease: EASE }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                    County
                  </Label>
                  <select
                    value={location.county}
                    onChange={(e) => setLocation({ ...location, county: e.target.value })}
                    className="h-12 w-full rounded-lg border border-field bg-paper px-4 text-sm text-ink outline-none focus:border-gold-ink"
                  >
                    <option value="">Select County</option>
                    {KENYAN_COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.county && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.county}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                    City
                  </Label>
                  <Input
                    value={location.city}
                    onChange={(e) => setLocation({ ...location, city: e.target.value })}
                    className="h-12 border-field bg-paper text-ink focus:border-gold-ink"
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.city}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                  Full Address
                </Label>
                <Input
                  value={location.address}
                  onChange={(e) => setLocation({ ...location, address: e.target.value })}
                  className="h-12 border-field bg-paper text-ink focus:border-gold-ink"
                />
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.address}</p>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(0)}
                  className="h-12 flex-1 border-line bg-paper text-ink hover:bg-surface"
                >
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (validateStep1()) setStep(2);
                  }}
                  className="h-12 flex-[2] bg-gold font-semibold text-ink hover:bg-gold-light"
                >
                  Next: Details
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2 — Features & Amenities (Clear Checkboxes) */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ ease: EASE }}
              className="space-y-8"
            >
              <div className="grid grid-cols-3 gap-4">
                {(["beds", "baths", "sizeSqm"] as const).map((field) => (
                  <div key={field} className="space-y-2">
                    <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                      {field === "sizeSqm" ? "Sqm" : field.charAt(0).toUpperCase() + field.slice(1)}
                    </Label>
                    <Input
                      type="number"
                      value={features[field]}
                      onChange={(e) => setFeatures({ ...features, [field]: e.target.value })}
                      className="h-12 border-field bg-paper text-ink focus:border-gold-ink"
                    />
                    {fieldErrors[field] && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors[field]}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <Label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
                  Amenities
                </Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {AMENITIES_LIST.map((a) => {
                    const checked = features.amenities.includes(a);
                    return (
                      <label
                        key={a}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3.5 text-sm transition-colors ${
                          checked
                            ? "border-gold-ink bg-gold-soft/70 font-medium text-ink shadow-sm"
                            : "border-line bg-paper text-ink-muted hover:border-gold-line hover:text-ink"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? features.amenities.filter((x) => x !== a)
                              : [...features.amenities, a];
                            setFeatures({ ...features, amenities: next });
                          }}
                          className="h-4 w-4 shrink-0 cursor-pointer accent-[#C9A84C]"
                        />
                        <span>{a}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="h-12 flex-1 border-line bg-paper text-ink hover:bg-surface"
                >
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (validateStep2()) setStep(3);
                  }}
                  className="h-12 flex-[2] bg-gold font-semibold text-ink hover:bg-gold-light"
                >
                  Next: Photos
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3 — Photos */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ ease: EASE }}
              className="space-y-8"
            >
              <div
                onClick={() => fileRef.current?.click()}
                className="group cursor-pointer rounded-xl border-2 border-dashed border-line bg-paper p-12 text-center transition-colors hover:border-gold-ink"
              >
                <input
                  type="file"
                  ref={fileRef}
                  multiple
                  onChange={onFileChange}
                  className="hidden"
                  accept="image/*"
                />
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft transition-transform group-hover:scale-110">
                  <ImagePlus className="text-gold-ink" size={20} />
                </div>
                <p className="text-sm font-medium text-ink">Upload property photos</p>
                <p className="mt-1 text-xs text-ink-muted">Click to select one or more images</p>
              </div>
              {fieldErrors.photos && (
                <p className="mt-2 text-xs text-red-700">{fieldErrors.photos}</p>
              )}
              <div className="grid grid-cols-3 gap-3">
                {photos.map((p, i) => (
                  <div
                    key={i}
                    className="relative aspect-video overflow-hidden rounded-lg border border-line bg-paper"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.preview} className="h-full w-full object-cover" alt="Preview" />
                    {p.uploading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Loader2 size={20} className="animate-spin text-white" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                      className="absolute right-1.5 top-1.5 cursor-pointer rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-red-600"
                      aria-label="Remove photo"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="h-12 flex-1 border-line bg-paper text-ink hover:bg-surface"
                >
                  Back
                </Button>
                <Button
                  onClick={onSubmit}
                  disabled={saving || photos.some((p) => p.uploading)}
                  className="h-12 flex-[2] bg-gold font-semibold text-ink hover:bg-gold-light"
                >
                  {saving ? (
                    <>
                      <Loader2 size={15} className="mr-2 animate-spin" /> Saving…
                    </>
                  ) : initialData ? (
                    "Save Changes"
                  ) : (
                    "Publish Listing"
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feature / Danger Zone */}
      {initialData && (
        <div className="mt-8 space-y-4">
          {!isFeatured && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gold-line bg-gold-soft/50 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex items-center gap-2 font-serif text-[18px] text-ink">
                  <Star size={18} className="text-gold-ink" fill="currentColor" /> Feature Listing
                </h3>
                <p className="mt-1 text-[12px] text-ink-muted">
                  Stand out at the top of search results for 30 days.
                </p>
              </div>
              <Button
                onClick={handleFeature}
                disabled={loading}
                className="h-10 shrink-0 bg-gold px-6 text-[12px] font-bold text-ink hover:bg-gold-light"
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  `PAY KES ${FEATURED_PRICE_KES}`
                )}
              </Button>
            </div>
          )}

          {isFeatured && (
            <div className="flex items-center gap-3 rounded-2xl border border-gold-line bg-gold-soft/40 p-5">
              <Star size={16} fill="currentColor" className="shrink-0 text-gold-ink" />
              <div>
                <p className="text-[13px] font-semibold text-ink">Currently featured</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  Featured until{" "}
                  {new Date(initialData.featuredUntil).toLocaleDateString("en-KE", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-2xl border border-red-600/20 bg-red-600/5 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-red-700">
              Danger Zone
            </span>
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  disabled={loading}
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium text-red-700 transition-opacity hover:opacity-80 disabled:opacity-50"
                >
                  <Trash2 size={14} /> Delete Forever
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-line bg-paper text-ink">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
                    Delete listing permanently?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-ink-muted">
                    This action cannot be undone.{" "}
                    <span className="font-medium text-ink">{initialData.title}</span> will be
                    removed from WaziRent.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    disabled={loading}
                    className="border-line bg-surface text-ink hover:bg-paper"
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleConfirmDelete}
                    disabled={loading}
                    className="border border-red-600/25 bg-red-600/10 text-red-700 hover:bg-red-600/20"
                  >
                    {loading ? "Deleting..." : "Yes, delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </div>
  );
}

