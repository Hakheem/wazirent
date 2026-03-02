"use client";

import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StepHeader } from "./StepHeader";
import { NavButtons } from "./NavButtons";
import { KENYAN_COUNTIES } from "../../../lib/constants";
import { IdentityState } from "../types";
import { EASE } from "../../../lib/constants";

interface IdentityStepProps {
  identity: IdentityState;
  setIdentity: React.Dispatch<React.SetStateAction<IdentityState>>;
  error: string;
  onNext: () => void;
}

export function IdentityStep({ identity, setIdentity, error, onNext }: IdentityStepProps) {
  return (
    <motion.div
      key="identity"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
    >
      <StepHeader
        title="Who are you?"
        subtitle="Your legal details — visible to buyers only if you choose to share them."
      />

      <div className="flex flex-col gap-4">
        {/* Legal name */}
        <div className="flex flex-col gap-1.5">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            Full legal name <span className="text-red-400">*</span>
          </Label>
          <Input
            value={identity.legalName}
            onChange={(e) => setIdentity({ ...identity, legalName: e.target.value })}
            placeholder="As it appears on your ID"
            className="h-11 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                       placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
          />
        </div>

        {/* WhatsApp */}
        <div className="flex flex-col gap-1.5">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            WhatsApp number <span className="text-red-400">*</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-sans text-[13px] text-[#5A5750]">
              🇰🇪
            </span>
            <Input
              value={identity.whatsapp}
              onChange={(e) => setIdentity({ ...identity, whatsapp: e.target.value })}
              placeholder="+254 712 345 678"
              type="tel"
              className="h-11 pl-10 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                         placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
            />
          </div>
          <p className="font-sans text-[11px] text-[#3A3A3A]">
            Leads might contact you directly on WhatsApp, ensure this is active.
          </p>
        </div>

        {/* County + Town */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
              County <span className="text-red-400">*</span>
            </Label>
            <select
              value={identity.county}
              onChange={(e) => setIdentity({ ...identity, county: e.target.value })}
              className="h-11 px-3 bg-[#1A1A1A] border border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                         rounded-[4px] focus:outline-none focus:border-[rgba(201,168,76,0.4)]
                         cursor-pointer appearance-none"
              style={{ WebkitAppearance: "none" }}
            >
              <option value="" disabled style={{ color: "#3A3A3A" }}>Select county</option>
              {KENYAN_COUNTIES.map((c) => (
                <option key={c} value={c} style={{ backgroundColor: "#1A1A1A" }}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
              Town / City <span className="text-red-400">*</span>
            </Label>
            <Input
              value={identity.town}
              onChange={(e) => setIdentity({ ...identity, town: e.target.value })}
              placeholder="e.g. Westlands"
              className="h-11 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                         placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
            />
          </div>
        </div>
      </div>

      {error && <p className="mt-4 font-sans text-[12px] text-red-400">{error}</p>}
      <NavButtons currentStep={0} onNext={onNext} />
    </motion.div>
  );
}

