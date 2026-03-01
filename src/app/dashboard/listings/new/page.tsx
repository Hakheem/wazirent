"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createListing } from "@/actions/listing";
import { uploadImageAction } from "@/actions/upload";
import {
  ArrowLeft, ArrowRight, Check, ImagePlus,
  Loader2, AlertCircle, X,
} from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LISTING_TYPES = [
  { value: "FOR_SALE",      label: "For Sale"       },
  { value: "FOR_RENT",      label: "For Rent"       },
  { value: "AIRBNB",        label: "Airbnb"         },
  { value: "SHORT_LET",     label: "Short Let"      },
  { value: "LEASE",         label: "Lease"          },
  { value: "LAND_FOR_SALE", label: "Land for Sale"  },
  { value: "COMMERCIAL",    label: "Commercial"     },
];

const PRICE_NOTES: Record<string, string> = {
  FOR_SALE:      "/asking price",
  FOR_RENT:      "/month",
  AIRBNB:        "/night",
  SHORT_LET:     "/month",
  LEASE:         "/month",
  LAND_FOR_SALE: "/asking price",
  COMMERCIAL:    "/month",
};

const KENYAN_COUNTIES = [
  "Nairobi","Mombasa","Kisumu","Nakuru","Eldoret","Kiambu","Machakos","Kajiado",
  "Muranga","Nyeri","Meru","Embu","Kirinyaga","Nyandarua","Laikipia","Samburu",
  "Isiolo","Marsabit","Mandera","Wajir","Garissa","Tana River","Lamu","Kilifi",
  "Kwale","Taita Taveta","Makueni","Kitui","Tharaka Nithi","Nyamira","Kisii",
  "Migori","Homa Bay","Siaya","Kakamega","Vihiga","Bungoma","Busia","Trans Nzoia",
  "West Pokot","Elgeyo Marakwet","Nandi","Uasin Gishu","Kericho","Bomet",
  "Narok","Baringo","Turkana","Pokot",
].sort();

const AMENITIES_LIST = [
  "Parking","WiFi","Swimming Pool","Gym","Generator","Borehole","Security",
  "CCTV","Garden","Balcony","Servant Quarters","Lift/Elevator","Solar",
  "Prepaid Electricity","Water Storage",
];

const STEPS = ["Details", "Location", "Features", "Photos"];

type PhotoItem = {
  file:      File;
  preview:   string;
  uploading: boolean;
  url:       string | null;
  error:     string | null;
};

export default function NewListingPage() {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step,   setStep]   = useState(0);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  const [details, setDetails] = useState({
    title: "", description: "", type: "", price: "",
  });
  const [location, setLocation] = useState({
    address: "", city: "", county: "",
  });
  const [features, setFeatures] = useState({
    beds: "", baths: "", sizeSqm: "", amenities: [] as string[],
  });
  const [photos, setPhotos] = useState<PhotoItem[]>([]);

  // ── Validation ──────────────────────────────────────────────────────────────

  function validate(): boolean {
    setError("");
    if (step === 0) {
      if (!details.type)               return err("Please select a listing type.");
      if (!details.title.trim())       return err("Title is required.");
      if (!details.price.trim())       return err("Price is required.");
      if (!details.description.trim()) return err("Description is required.");
    }
    if (step === 1) {
      if (!location.address.trim()) return err("Address is required.");
      if (!location.city.trim())    return err("City / estate is required.");
      if (!location.county)         return err("Please select a county.");
    }
    if (step === 3) {
      if (photos.length === 0)                  return err("Upload at least one photo.");
      if (photos.some((p) => p.uploading))      return err("Please wait for uploads to finish.");
      if (photos.some((p) => p.error))          return err("Some photos failed — remove them and retry.");
      if (!photos.some((p) => p.url))           return err("No photos uploaded successfully.");
    }
    return true;
  }

  function err(msg: string): false { setError(msg); return false; }

  function next()  { if (validate()) setStep((s) => s + 1); }
  function back()  { setError(""); setStep((s) => s - 1); }

  function toggleAmenity(a: string) {
    setFeatures((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));
  }

  // ── Photo upload ────────────────────────────────────────────────────────────

  async function handleFiles(files: FileList) {
    const incoming = Array.from(files).slice(0, 10 - photos.length);
    const newItems: PhotoItem[] = incoming.map((file) => ({
      file,
      preview:   URL.createObjectURL(file),
      uploading: true,
      url:       null,
      error:     null,
    }));

    setPhotos((prev) => [...prev, ...newItems]);

    // Upload each to Cloudinary via server action in parallel
    await Promise.all(
      newItems.map(async (item) => {
        const form = new FormData();
        form.append("file", item.file);
        const result = await uploadImageAction(form, "listings");

        setPhotos((prev) =>
          prev.map((p) =>
            p.preview !== item.preview ? p : {
              ...p,
              uploading: false,
              url:       result.ok ? result.url   : null,
              error:     result.ok ? null          : result.error,
            }
          )
        );
      })
    );
  }

  function removePhoto(preview: string) {
    setPhotos((prev) => prev.filter((p) => p.preview !== preview));
  }

  // ── Submit ──────────────────────────────────────────────────────────────────

  async function handleSubmit() {
    if (!validate()) return;
    setSaving(true);
    setError("");

    const result = await createListing({
      title:       details.title.trim(),
      description: details.description.trim(),
      type:        details.type,
      price:       parseFloat(details.price.replace(/,/g, "")),
      priceNote:   PRICE_NOTES[details.type] ?? "",
      address:     location.address.trim(),
      city:        location.city.trim(),
      county:      location.county,
      beds:        features.beds    ? parseInt(features.beds)    : null,
      baths:       features.baths   ? parseInt(features.baths)   : null,
      sizeSqm:     features.sizeSqm ? parseInt(features.sizeSqm) : null,
      amenities:   features.amenities,
      images:      photos.filter((p) => p.url).map((p) => p.url!),
    });

    if (!result.ok) { setError(result.error); setSaving(false); return; }
    router.push("/dashboard/listings");
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-[680px] mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => router.push("/dashboard/listings")}
          className="w-8 h-8 rounded-[4px] border border-white/[0.1] flex items-center justify-center
                     text-[#5A5750] hover:text-[#F0EDE6] hover:border-white/20
                     bg-transparent cursor-pointer transition-colors duration-150">
          <ArrowLeft size={14} />
        </button>
        <div>
          <h1 className="font-serif text-[28px] font-light text-[#F0EDE6] leading-tight">Add a listing</h1>
          <p className="font-sans text-[12px] text-[#5A5750]">Goes live after admin review.</p>
        </div>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-1.5 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold transition-all duration-300"
                style={{
                  backgroundColor: step > i ? "#C9A84C" : step === i ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.04)",
                  color:           step > i ? "#0F0F0F"  : step === i ? "#C9A84C" : "#3A3A3A",
                  border:          step === i ? "1px solid rgba(201,168,76,0.4)" : "none",
                }}>
                {step > i ? <Check size={10} strokeWidth={3} /> : i + 1}
              </div>
              <span className="font-sans text-[12px] hidden sm:block"
                style={{ color: step >= i ? "#8A8680" : "#3A3A3A" }}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-5 h-px mx-1 transition-colors duration-300"
                style={{ backgroundColor: step > i ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.06)" }} />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ── Step 0: Details ── */}
        {step === 0 && (
          <motion.div key="details"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-7"
          >
            <h2 className={h2}>Listing details</h2>
            <div className="flex flex-col gap-5">

              <div className="flex flex-col gap-2">
                <Label className={lbl}>Listing type <span className="text-red-400">*</span></Label>
                <div className="flex flex-wrap gap-2">
                  {LISTING_TYPES.map(({ value, label }) => (
                    <Chip key={value} active={details.type === value}
                      onClick={() => setDetails({ ...details, type: value })}>
                      {label}
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className={lbl}>Title <span className="text-red-400">*</span></Label>
                <Input value={details.title} maxLength={100}
                  onChange={(e) => setDetails({ ...details, title: e.target.value })}
                  placeholder="e.g. Modern 3BR Apartment in Kilimani"
                  className={inp} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className={lbl}>
                  Price (KES) <span className="text-red-400">*</span>
                  {details.type && (
                    <span className="ml-2 normal-case tracking-normal font-light text-[#3A3A3A]">
                      {PRICE_NOTES[details.type]}
                    </span>
                  )}
                </Label>
                <Input value={details.price}
                  onChange={(e) => setDetails({ ...details, price: e.target.value.replace(/[^0-9,]/g, "") })}
                  placeholder="e.g. 85,000"
                  className={inp} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className={lbl}>Description <span className="text-red-400">*</span></Label>
                <Textarea value={details.description} rows={5} maxLength={2000}
                  onChange={(e) => setDetails({ ...details, description: e.target.value })}
                  placeholder="Describe the property — highlights, nearby amenities, terms..."
                  className="bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm leading-relaxed
                             placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0
                             rounded-[4px] resize-none" />
                <p className="font-sans text-[11px] text-[#3A3A3A] text-right">{details.description.length}/2000</p>
              </div>
            </div>

            {error && <ErrMsg msg={error} />}
            <NavRow onNext={next} step={step} />
          </motion.div>
        )}

        {/* ── Step 1: Location ── */}
        {step === 1 && (
          <motion.div key="location"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-7"
          >
            <h2 className={h2}>Location</h2>
            <div className="flex flex-col gap-5">

              <div className="flex flex-col gap-1.5">
                <Label className={lbl}>Full address <span className="text-red-400">*</span></Label>
                <Input value={location.address}
                  onChange={(e) => setLocation({ ...location, address: e.target.value })}
                  placeholder="e.g. 14 Ngong Road, opposite Junction Mall"
                  className={inp} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label className={lbl}>City / Estate <span className="text-red-400">*</span></Label>
                  <Input value={location.city}
                    onChange={(e) => setLocation({ ...location, city: e.target.value })}
                    placeholder="e.g. Kilimani"
                    className={inp} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className={lbl}>County <span className="text-red-400">*</span></Label>
                  <select value={location.county}
                    onChange={(e) => setLocation({ ...location, county: e.target.value })}
                    className={sel} style={{ WebkitAppearance: "none" }}>
                    <option value="" disabled>Select county</option>
                    {KENYAN_COUNTIES.map((c) => (
                      <option key={c} value={c} style={{ backgroundColor: "#1A1A1A" }}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {error && <ErrMsg msg={error} />}
            <NavRow onNext={next} onBack={back} step={step} />
          </motion.div>
        )}

        {/* ── Step 2: Features ── */}
        {step === 2 && (
          <motion.div key="features"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-7"
          >
            <h2 className={h2}>Features <span className="font-sans text-[14px] text-[#5A5750] font-light ml-2">all optional</span></h2>
            <div className="flex flex-col gap-5">

              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: "beds",    label: "Bedrooms",  placeholder: "e.g. 3"   },
                  { key: "baths",   label: "Bathrooms", placeholder: "e.g. 2"   },
                  { key: "sizeSqm", label: "Size (m²)", placeholder: "e.g. 120" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key} className="flex flex-col gap-1.5">
                    <Label className={lbl}>{label}</Label>
                    <Input value={features[key as keyof typeof features] as string}
                      onChange={(e) => setFeatures({ ...features, [key]: e.target.value.replace(/\D/g, "") })}
                      placeholder={placeholder}
                      className={inp} />
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <Label className={lbl}>Amenities</Label>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES_LIST.map((a) => (
                    <Chip key={a} active={features.amenities.includes(a)}
                      onClick={() => toggleAmenity(a)} showCheck>
                      {a}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>

            {error && <ErrMsg msg={error} />}
            <NavRow onNext={next} onBack={back} step={step} />
          </motion.div>
        )}

        {/* ── Step 3: Photos ── */}
        {step === 3 && (
          <motion.div key="photos"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-7"
          >
            <h2 className={h2}>Photos</h2>
            <p className="font-sans text-[12px] text-[#5A5750] mb-6">
              Up to 10 photos. First photo is the cover image.
            </p>

            {photos.length < 10 && (
              <div onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center gap-3 p-8 mb-5 rounded-[6px]
                           border-2 border-dashed cursor-pointer
                           hover:border-[rgba(201,168,76,0.3)] hover:bg-[rgba(201,168,76,0.02)]
                           transition-all duration-200"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}>
                <ImagePlus size={28} strokeWidth={1} className="text-[#3A3A3A]" />
                <div className="text-center">
                  <p className="font-sans text-[13px] text-[#8A8680]">Click to upload photos</p>
                  <p className="font-sans text-[11px] text-[#3A3A3A] mt-1">
                    JPG, PNG or WebP · Max 10MB each · {10 - photos.length} slots remaining
                  </p>
                </div>
              </div>
            )}

            <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)} />

            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mb-2">
                {photos.map((photo, idx) => (
                  <div key={photo.preview}
                    className="relative aspect-[4/3] rounded-[4px] overflow-hidden bg-[#1A1A1A]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.preview} alt="" className="w-full h-full object-cover" />

                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 font-sans text-[9px] tracking-[0.06em] uppercase
                                       px-1.5 py-0.5 rounded-[3px]"
                        style={{ backgroundColor: "rgba(201,168,76,0.9)", color: "#0F0F0F" }}>
                        Cover
                      </span>
                    )}

                    {photo.uploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Loader2 size={20} className="text-[#C9A84C] animate-spin" />
                      </div>
                    )}
                    {photo.error && (
                      <div className="absolute inset-0 bg-red-900/40 flex items-center justify-center">
                        <AlertCircle size={20} className="text-red-400" />
                      </div>
                    )}
                    {photo.url && !photo.uploading && (
                      <div className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                        <Check size={10} strokeWidth={3} className="text-white" />
                      </div>
                    )}

                    <button onClick={() => removePhoto(photo.preview)}
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/70
                                 flex items-center justify-center cursor-pointer border-none
                                 hover:bg-red-500 transition-colors duration-150">
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {error && <ErrMsg msg={error} />}
            <NavRow
              onNext={handleSubmit}
              onBack={back}
              nextLabel={saving ? "" : "Submit for review"}
              step={step}
              disabled={saving || photos.some((p) => p.uploading)}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

// ─── Micro-components ─────────────────────────────────────────────────────────

const h2  = "font-serif text-[20px] font-light text-[#F0EDE6] mb-6";
const lbl = "font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]";
const inp = "h-11 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]";
const sel = "h-11 px-3 bg-[#1A1A1A] border border-white/[0.08] text-[#F0EDE6] font-sans text-sm rounded-[4px] focus:outline-none focus:border-[rgba(201,168,76,0.4)] cursor-pointer w-full";

function Chip({ active, onClick, showCheck, children }: {
  active: boolean; onClick: () => void; showCheck?: boolean; children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick}
      className="px-3 py-1.5 rounded-[4px] font-sans text-[12px] border transition-all duration-150 cursor-pointer flex items-center gap-1.5"
      style={{
        borderColor:     active ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.08)",
        backgroundColor: active ? "rgba(201,168,76,0.08)" : "transparent",
        color:           active ? "#C9A84C" : "#8A8680",
      }}>
      {showCheck && active && <Check size={10} strokeWidth={3} />}
      {children}
    </button>
  );
}

function ErrMsg({ msg }: { msg: string }) {
  return (
    <div className="flex items-center gap-2 mt-5 p-3 rounded-[4px]"
      style={{ backgroundColor: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)" }}>
      <AlertCircle size={13} className="text-red-400 shrink-0" />
      <p className="font-sans text-[12px] text-red-400">{msg}</p>
    </div>
  );
}

function NavRow({ onNext, onBack, nextLabel = "Continue", step, disabled = false }: {
  onNext:     () => void;
  onBack?:    () => void;
  nextLabel?: string;
  step:       number;
  disabled?:  boolean;
}) {
  return (
    <div className="flex gap-3 mt-8">
      {onBack && (
        <Button variant="outline" onClick={onBack}
          className="h-11 px-5 font-sans text-[13px] text-[#8A8680] border-white/[0.1]
                     bg-transparent hover:border-white/20 hover:text-[#F0EDE6] rounded-[4px] cursor-pointer gap-2">
          <ArrowLeft size={14} /> Back
        </Button>
      )}
      <Button onClick={onNext} disabled={disabled}
        className="flex-1 h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                   tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer
                   disabled:opacity-60 disabled:cursor-not-allowed">
        {disabled && step === 3
          ? <Loader2 size={15} className="animate-spin" />
          : <>{nextLabel} <ArrowRight size={14} strokeWidth={2} /></>
        }
      </Button>
    </div>
  );
}

