"use client";

import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StepHeader } from "./StepHeader";
import { NavButtons } from "./NavButtons";
import { User, Building2, Check } from "lucide-react";
import { EXPERIENCE_OPTIONS, SPECIALISATIONS, EASE } from "../../../lib/constants";
import { ProfessionalState, AgentType } from "../types";

interface ProfessionalStepProps {
  professional: ProfessionalState;
  setProfessional: React.Dispatch<React.SetStateAction<ProfessionalState>>;
  error: string;
  onNext: () => void;
}

export function ProfessionalStep({ professional, setProfessional, error, onNext }: ProfessionalStepProps) {
  const toggleSpecialisation = (s: string) => {
    setProfessional((prev) => ({
      ...prev,
      specialisations: prev.specialisations.includes(s)
        ? prev.specialisations.filter((x) => x !== s)
        : [...prev.specialisations, s],
    }));
  };

  const setAgentType = (value: AgentType) => {
    setProfessional({ ...professional, agentType: value });
  };

  return (
    <motion.div
      key="professional"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
    >
      <StepHeader
        title="Your credentials"
        subtitle="Help buyers understand your background and what you specialise in."
      />

      <div className="flex flex-col gap-5">
        {/* Individual / Agency toggle */}
        <div className="flex flex-col gap-2">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            I am a <span className="text-red-400">*</span>
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: "INDIVIDUAL" as const, label: "Individual", sub: "Owner or sole agent", Icon: User },
              { value: "AGENCY" as const, label: "Agency", sub: "Registered company", Icon: Building2 },
            ]).map(({ value, label, sub, Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setAgentType(value)}
                className="relative flex flex-col items-start gap-1 p-4 rounded-[4px] border transition-all duration-200 cursor-pointer text-left"
                style={{
                  borderColor: professional.agentType === value ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.07)",
                  backgroundColor: professional.agentType === value ? "rgba(201,168,76,0.05)" : "transparent",
                }}
              >
                <Icon size={16} strokeWidth={1.5}
                  style={{ color: professional.agentType === value ? "#C9A84C" : "#5A5750" }} />
                <span className="font-sans text-[13px] font-medium"
                  style={{ color: professional.agentType === value ? "#F0EDE6" : "#8A8680" }}>
                  {label}
                </span>
                <span className="font-sans text-[11px]"
                  style={{ color: professional.agentType === value ? "#8A8680" : "#3A3A3A" }}>
                  {sub}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Agency name — conditional */}
        {professional.agentType === "AGENCY" && (
          <div className="flex flex-col gap-1.5">
            <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
              Agency / company name <span className="text-red-400">*</span>
            </Label>
            <Input
              value={professional.agencyName}
              onChange={(e) => setProfessional({ ...professional, agencyName: e.target.value })}
              placeholder="e.g. Apex Properties Ltd"
              className="h-11 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                         placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
            />
          </div>
        )}

        {/* EARB license */}
        <div className="flex flex-col gap-1.5">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750] flex items-center gap-2">
            EARB license number
            <span className="normal-case tracking-normal font-light text-[#3A3A3A]">(optional)</span>
            <span className="ml-auto font-sans text-[10px] tracking-[0.06em] uppercase px-2 py-0.5 rounded-full"
              style={{ backgroundColor: "rgba(201,168,76,0.1)", color: "#C9A84C", border: "1px solid rgba(201,168,76,0.2)" }}>
              ✦ Verified badge
            </span>
          </Label>
          <Input
            value={professional.earbLicense}
            onChange={(e) => setProfessional({ ...professional, earbLicense: e.target.value })}
            placeholder="e.g. EARB/2024/00123"
            className="h-11 bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                       placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]"
          />
          <p className="font-sans text-[11px] text-[#3A3A3A]">
            Agents with a verified EARB number get a badge on their profile and listings.
          </p>
        </div>

        {/* Experience */}
        <div className="flex flex-col gap-2">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            Years of experience <span className="text-red-400">*</span>
          </Label>
          <div className="flex flex-wrap gap-2">
            {EXPERIENCE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setProfessional({ ...professional, yearsExperience: opt })}
                className="px-3 py-1.5 rounded-[4px] font-sans text-[12px] border transition-all duration-200 cursor-pointer"
                style={{
                  borderColor: professional.yearsExperience === opt ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.08)",
                  backgroundColor: professional.yearsExperience === opt ? "rgba(201,168,76,0.08)" : "transparent",
                  color: professional.yearsExperience === opt ? "#C9A84C" : "#8A8680",
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Specialisations */}
        <div className="flex flex-col gap-2">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            Specialisations <span className="text-red-400">*</span>
            <span className="ml-2 font-light normal-case tracking-normal text-[#3A3A3A]">(select all that apply)</span>
          </Label>
          <div className="flex flex-wrap gap-2">
            {SPECIALISATIONS.map((s) => {
              const active = professional.specialisations.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSpecialisation(s)}
                  className="px-3 py-1.5 rounded-[4px] font-sans text-[12px] border transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                  style={{
                    borderColor: active ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.08)",
                    backgroundColor: active ? "rgba(201,168,76,0.08)" : "transparent",
                    color: active ? "#C9A84C" : "#8A8680",
                  }}
                >
                  {active && <Check size={10} strokeWidth={3} />}
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && <p className="mt-4 font-sans text-[12px] text-red-400">{error}</p>}
      <NavButtons currentStep={1} onNext={onNext} />
    </motion.div>
  );
}

