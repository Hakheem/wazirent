"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createListing, updateListing, deleteListing, featureListing } from "@/actions/listing";
import { uploadImageAction } from "@/actions/upload";
import { KENYAN_COUNTIES, EASE } from "@/lib/constants"; 
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  ImagePlus, 
  Loader2, 
  AlertCircle, 
  X, 
  Trash2, 
  Star 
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
  "Borehole", "Swimming Pool", "Gym", "Backup Generator", 
  "CCTV", "High Speed Lifts", "Electric Fence", "Garden", 
  "Parking", "Balcony"
];

export default function ListingForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const [photos, setPhotos] = useState<any[]>(
    initialData?.images?.map((url: string) => ({ preview: url, url, uploading: false })) || []
  );

  async function handleDelete() {
    if (!confirm("Are you sure? This action is permanent.")) return;
    setLoading(true);
    const res = await deleteListing(initialData.id);
    if (res.ok) router.push("/dashboard/listings");
    else { setError(res.error); setLoading(false); }
  }

  async function handleFeature() {
    setLoading(true);
    const res = await featureListing(initialData.id, "dummy_paystack_ref");
    if (res.ok) router.refresh();
    else setError(res.error);
    setLoading(false);
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newPhotos = files.map(f => ({ preview: URL.createObjectURL(f), uploading: true, url: null }));
    setPhotos(prev => [...prev, ...newPhotos]);

    for (let i = 0; i < files.length; i++) {
      const formData = new FormData();
      formData.append("file", files[i]);
      const res = await uploadImageAction(formData, "listings");
      
      setPhotos(prev => {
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
    const payload = {
      ...details,
      ...location,
      ...features,
      price: parseFloat(details.price.replace(/,/g, "")),
      beds: features.beds ? parseInt(features.beds) : null,
      baths: features.baths ? parseInt(features.baths) : null,
      sizeSqm: features.sizeSqm ? parseInt(features.sizeSqm) : null,
      images: photos.map(p => p.url).filter(Boolean),
    };
    const res = initialData ? await updateListing(initialData.id, payload as any) : await createListing(payload as any);
    if (res.ok) {
      router.push("/dashboard/listings");
      router.refresh();
    } else {
      setError(res.error);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-170 mx-auto pb-20">
        <div className="mb-12 flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 bg-white/5" />
            <Skeleton className="h-4 w-24 bg-white/5 mt-2" />
          </div>
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((s) => (
              <Skeleton key={s} className="h-1 w-8 rounded-full bg-white/5" />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Skeleton className="h-32 w-full bg-white/5 rounded-lg" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-12 bg-white/5 rounded-lg" />
            <Skeleton className="h-12 bg-white/5 rounded-lg" />
          </div>
          <Skeleton className="h-40 w-full bg-white/5 rounded-lg" />
          <Skeleton className="h-12 w-full bg-white/5 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-170 mx-auto pb-20">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-serif text-[#F0EDE6]">{initialData ? "Edit Listing" : "New Listing"}</h1>
          <p className="text-[13px] text-[#8A8680] mt-1">Step {step + 1} of 4</p>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((s) => (
            <div key={s} className={`h-1 w-8 rounded-full transition-colors duration-500 ${step >= s ? "bg-[#C9A84C]" : "bg-white/5"}`} />
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/20 flex gap-3 items-center">
          <AlertCircle size={16} className="text-red-500" />
          <p className="text-xs text-red-500">{error}</p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ ease: EASE }} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Title</Label>
              <Input value={details.title} onChange={e => setDetails({...details, title: e.target.value})} placeholder="e.g. Modern 3 Bedroom Apartment" className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Property Type</Label>
                <select value={details.type} onChange={e => setDetails({...details, type: e.target.value})} className="w-full h-12 bg-[#1A1A1A] border border-white/10 rounded-lg px-4 text-sm text-[#F0EDE6] outline-none">
                  <option value="">Select Type</option>
                  {LISTING_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Price (KES)</Label>
                <Input type="number" value={details.price} onChange={e => setDetails({...details, price: e.target.value})} placeholder="50000" className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Description</Label>
              <Textarea value={details.description} onChange={e => setDetails({...details, description: e.target.value})} className="min-h-37.5 bg-white/5 border-white/10 text-[#F0EDE6]" />
            </div>
            <Button onClick={() => setStep(1)} className="w-full h-12 font-bold">Next: Location</Button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ ease: EASE }} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">County</Label>
                <select value={location.county} onChange={e => setLocation({...location, county: e.target.value})} className="w-full h-12 bg-[#1A1A1A] border border-white/10 rounded-lg px-4 text-sm text-[#F0EDE6] outline-none">
                  <option value="">Select County</option>
                  {KENYAN_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">City</Label>
                <Input value={location.city} onChange={e => setLocation({...location, city: e.target.value})} className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Full Address</Label>
              <Input value={location.address} onChange={e => setLocation({...location, address: e.target.value})} className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(0)} className="h-12 flex-1 border-white/10 text-[#F0EDE6] bg-transparent">Back</Button>
              <Button onClick={() => setStep(2)} className="h-12 flex-2 font-bold">Next: Details</Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ ease: EASE }} className="space-y-8">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Beds</Label>
                <Input type="number" value={features.beds} onChange={e => setFeatures({...features, beds: e.target.value})} className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Baths</Label>
                <Input type="number" value={features.baths} onChange={e => setFeatures({...features, baths: e.target.value})} className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Sqm</Label>
                <Input type="number" value={features.sizeSqm} onChange={e => setFeatures({...features, sizeSqm: e.target.value})} className="h-12 bg-white/5 border-white/10 text-[#F0EDE6]" />
              </div>
            </div>
            <div className="space-y-4">
              <Label className="text-[12px] uppercase tracking-widest text-[#8A8680]">Amenities</Label>
              <div className="grid grid-cols-2 gap-3">
                {AMENITIES_LIST.map(a => (
                  <button key={a} type="button" onClick={() => {
                    const next = features.amenities.includes(a) ? features.amenities.filter(x => x !== a) : [...features.amenities, a];
                    setFeatures({...features, amenities: next});
                  }} className={`flex items-center gap-3 p-3 rounded border text-xs transition-colors ${features.amenities.includes(a) ? "bg-[#C9A84C]/10 border-[#C9A84C] text-[#C9A84C]" : "bg-white/5 border-white/5 text-[#8A8680]"}`}>
                    <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${features.amenities.includes(a) ? "bg-[#C9A84C] border-[#C9A84C]" : "border-white/20"}`}>
                      {features.amenities.includes(a) && <Check size={10} className="text-black" />}
                    </div>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="h-12 flex-1 border-white/10 text-[#F0EDE6] bg-transparent">Back</Button>
              <Button onClick={() => setStep(3)} className="h-12 flex-2  font-bold">Next: Photos</Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ ease: EASE }} className="space-y-8">
            <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center hover:border-[#C9A84C]/50 cursor-pointer group transition-colors">
              <input type="file" ref={fileRef} multiple onChange={onFileChange} className="hidden" accept="image/*" />
              <div className="bg-[#C9A84C]/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <ImagePlus className="text-[#C9A84C]" size={20} />
              </div>
              <p className="text-[#F0EDE6] text-sm font-medium">Upload property photos</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {photos.map((p, i) => (
                <div key={i} className="aspect-video rounded overflow-hidden relative border border-white/10 bg-white/5">
                  <img src={p.preview} className="w-full h-full object-cover" alt="Preview" />
                  {p.uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Skeleton className="w-12 h-12 rounded-full bg-white/10" />
                    </div>
                  )}
                  <button type="button" onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-black/60 rounded-full p-1 hover:bg-red-500 transition-colors"><X size={12} className="text-white" /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)} className="h-12 flex-1 border-white/10 text-[#F0EDE6] bg-transparent">Back</Button>
              <Button onClick={onSubmit} disabled={saving || photos.some(p => p.uploading)} className="h-12 flex-2  font-bold">
                {saving ? (
                  <>
                    <Skeleton className="w-5 h-5 rounded-full bg-white/20 mr-2" />
                    <Skeleton className="w-24 h-4 bg-white/20" />
                  </>
                ) : initialData ? "Save Changes" : "Publish Listing"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {initialData && (
        <div className="mt-12 pt-12 border-t border-white/5 space-y-6">
          {!initialData.featuredUntil && (
            <div className="p-6 rounded-xl bg-linear-to-br from-[#C9A84C]/10 to-transparent border border-[#C9A84C]/20 flex items-center justify-between">
              <div>
                <h3 className="text-[#C9A84C] font-serif text-[18px] flex items-center gap-2">
                  <Star size={18} fill="#C9A84C" /> Feature Listing
                </h3>
                <p className="text-[12px] text-[#8A8680] mt-1">Stand out at the top for 7 days.</p>
              </div>
              <Button onClick={handleFeature} disabled={loading} className="bg-[#C9A84C] text-black h-10 px-6 text-[12px] font-bold hover:bg-[#E2C47A]">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-4 h-4 rounded-full bg-black/20" />
                    <Skeleton className="w-16 h-3 bg-black/20" />
                  </div>
                ) : "PAY KES 125"}
              </Button>
            </div>
          )}
          <div className="p-4 rounded-xl border border-red-500/10 bg-red-500/5 flex items-center justify-between">
            <span className="text-[11px] p-text uppercase tracking-widest font-medium">Danger Zone</span>
            <button type="button" onClick={handleDelete} disabled={loading} className="cursor-pointer p-text hover:text-red-400 text-xs flex items-center gap-2 transition-colors disabled:opacity-50">
              {loading ? (
                <>
                  <Skeleton className="w-4 h-4 rounded-full bg-red-500/20" />
                  <Skeleton className="w-24 h-3 bg-red-500/20" />
                </>
              ) : (
                <>
                  <Trash2 size={14} className=' ' /> Delete Forever
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

