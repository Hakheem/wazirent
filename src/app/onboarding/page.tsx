"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Home, ArrowRight, Loader2, CheckCircle } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STEPS = ["Your Profile", "Legal"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step,          setStep]          = useState(0);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [form,          setForm]          = useState({ phone: "", bio: "" });

  async function handleComplete() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/agent/complete-onboarding", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: form.phone, bio: form.bio, acceptedTerms: true }),
    });

    const data = await res.json() as { ok?: boolean; error?: string };

    if (!res.ok || !data.ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    setStep(2);
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col items-center justify-center padded py-16">

      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-12">
        <div className="w-8 h-8 bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F]">
          <Home size={15} strokeWidth={2} />
        </div>
        <span className="font-serif text-[20px] font-medium text-[#F0EDE6] tracking-[0.02em]">
          Wazi<span className="text-[#C9A84C]">Rent</span>
        </span>
      </div>

      {/* Step dots */}
      {step < 2 && (
        <div className="flex items-center gap-3 mb-10">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium font-sans transition-all duration-300"
                  style={{
                    backgroundColor: step >= i ? "#C9A84C" : "rgba(255,255,255,0.06)",
                    color:           step >= i ? "#0F0F0F"  : "#5A5750",
                  }}>
                  {i + 1}
                </div>
                <span className="font-sans text-[12px] tracking-[0.04em]"
                  style={{ color: step >= i ? "#F0EDE6" : "#5A5750" }}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-8 h-px transition-colors duration-300"
                  style={{ backgroundColor: step > i ? "#C9A84C" : "rgba(255,255,255,0.1)" }} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-[480px]">
        <AnimatePresence mode="wait">

          {/* Step 0 — Profile */}
          {step === 0 && (
            <motion.div key="profile"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
            >
              <h1 className="font-serif text-[28px] font-light text-[#F0EDE6] mb-1">Complete your profile</h1>
              <p className="font-sans text-[13px] text-[#5A5750] mb-8">
                This helps buyers and renters find and trust you.
              </p>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="phone" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
                    Phone number <span className="text-red-400">*</span>
                  </Label>
                  <Input id="phone" type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+254 712 345 678"
                    className="h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6] font-sans text-sm
                               placeholder:text-[#5A5750] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="bio" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
                    Short bio <span className="text-[#5A5750] normal-case tracking-normal font-light">(optional)</span>
                  </Label>
                  <Textarea id="bio" value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="e.g. Licensed real estate agent with 5+ years in Nairobi..."
                    rows={3}
                    className="bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6] font-sans text-sm
                               placeholder:text-[#5A5750] focus:border-[rgba(201,168,76,0.4)] focus:ring-0
                               rounded-[4px] resize-none"
                  />
                </div>
              </div>

              {error && <p className="mt-4 font-sans text-[12px] text-red-400">{error}</p>}

              <Button
                onClick={() => {
                  if (!form.phone.trim()) { setError("Phone number is required."); return; }
                  setError("");
                  setStep(1);
                }}
                className="w-full h-11 mt-8 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                           tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer"
              >
                Continue <ArrowRight size={14} strokeWidth={2} />
              </Button>
            </motion.div>
          )}

          {/* Step 1 — Legal */}
          {step === 1 && (
            <motion.div key="legal"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
            >
              <h1 className="font-serif text-[28px] font-light text-[#F0EDE6] mb-1">Terms &amp; conditions</h1>
              <p className="font-sans text-[13px] text-[#5A5750] mb-6">
                Please read and accept before listing properties.
              </p>

              {/* Scroll box */}
              <div className="h-52 overflow-y-auto rounded-[4px] border border-white/[0.08] bg-[#0F0F0F] p-5 mb-6
                              font-sans text-[12px] text-[#8A8680] leading-relaxed space-y-3">
                <p className="text-[#F0EDE6] font-medium text-[13px]">WaziRent Agent Agreement</p>
                <p>By creating listings on WaziRent, you agree to the following terms:</p>
                <p><strong className="text-[#F0EDE6]">1. Accurate listings.</strong> All property details, prices, and photos must be accurate and not misleading.</p>
                <p><strong className="text-[#F0EDE6]">2. Authorisation.</strong> You confirm you are authorised to list and market the properties you submit, either as the owner or an appointed agent.</p>
                <p><strong className="text-[#F0EDE6]">3. Compliance.</strong> You agree to comply with all applicable Kenyan real estate laws, including the Estate Agents Act (Cap 533) where applicable.</p>
                <p><strong className="text-[#F0EDE6]">4. Conduct.</strong> You will respond to leads in a timely and professional manner and not engage in discriminatory practices.</p>
                <p><strong className="text-[#F0EDE6]">5. Fees.</strong> Subscription fees are charged as per your selected plan. Failure to pay may result in listings being deactivated.</p>
                <p><strong className="text-[#F0EDE6]">6. Content.</strong> WaziRent reserves the right to reject or remove listings that violate our policies without notice.</p>
                <p><strong className="text-[#F0EDE6]">7. Privacy.</strong> Lead contact details are provided solely for completing property transactions and must not be used for unrelated marketing.</p>
                <p>WaziRent reserves the right to update these terms at any time. Continued use constitutes acceptance of the revised terms.</p>
              </div>

              {/* Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer mb-6">
                <div
                  onClick={() => setAcceptedTerms(!acceptedTerms)}
                  className="mt-0.5 w-5 h-5 rounded-[3px] border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer"
                  style={{
                    borderColor:     acceptedTerms ? "#C9A84C" : "rgba(255,255,255,0.15)",
                    backgroundColor: acceptedTerms ? "#C9A84C" : "transparent",
                  }}
                >
                  {acceptedTerms && (
                    <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                      <path d="M1 4L4 7.5L10 1" stroke="#0F0F0F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="font-sans text-[13px] text-[#8A8680] leading-snug hover:text-[#F0EDE6] transition-colors duration-200">
                  I have read and agree to the WaziRent Agent Terms &amp; Conditions
                </span>
              </label>

              {error && <p className="mb-4 font-sans text-[12px] text-red-400">{error}</p>}

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => { setError(""); setStep(0); }}
                  className="flex-1 h-11 font-sans text-[13px] text-[#8A8680] border-white/[0.1]
                             bg-transparent hover:border-white/20 hover:text-[#F0EDE6] rounded-[4px] cursor-pointer">
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (!acceptedTerms) { setError("You must accept the terms to continue."); return; }
                    handleComplete();
                  }}
                  disabled={loading}
                  className="flex-[2] h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                             tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer
                             disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading
                    ? <Loader2 size={15} className="animate-spin" />
                    : <>Accept &amp; Continue <ArrowRight size={14} strokeWidth={2} /></>
                  }
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2 — Done */}
          {step === 2 && (
            <motion.div key="done"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)]
                              flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={30} strokeWidth={1.5} className="text-[#C9A84C]" />
              </div>
              <h1 className="font-serif text-[30px] font-light text-[#F0EDE6] mb-2">You&apos;re all set</h1>
              <p className="font-sans text-[13px] text-[#5A5750] mb-8 max-w-[300px] mx-auto">
                Your agent profile is ready. Start adding listings — they go live after admin review.
              </p>
              <Button
                onClick={() => router.push("/dashboard")}
                className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                           tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer"
              >
                Go to Dashboard <ArrowRight size={14} strokeWidth={2} />
              </Button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

