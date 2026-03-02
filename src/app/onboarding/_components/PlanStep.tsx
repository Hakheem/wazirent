"use client";

import { motion } from "framer-motion";
import { StepHeader } from "./StepHeader";
import { NavButtons } from "./NavButtons";
import { Check } from "lucide-react";
import { PLANS, EASE } from "../../../lib/constants";

interface PlanStepProps {
  selectedPlan: string;
  setSelectedPlan: (plan: string) => void;
  onNext: () => void;
}

export function PlanStep({ selectedPlan, setSelectedPlan, onNext }: PlanStepProps) {
  return (
    <motion.div
      key="plan"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
    >
      <StepHeader
        title="Choose your plan"
        subtitle="Don't worry — you won't be charged yet."
      />

      {/* Free trial banner */}
      <div
        className="flex items-start gap-3 p-4 rounded-[6px] mb-6"
        style={{ backgroundColor: "rgba(201,168,76,0.07)", border: "1px solid rgba(201,168,76,0.2)" }}
      >
        <span className="text-[20px] shrink-0">🎉</span>
        <div>
          <p className="font-sans text-[13px] font-medium text-[#F0EDE6] mb-0.5">
            21-day free trial — no card required
          </p>
          <p className="font-sans text-[12px] text-[#8A8680] leading-relaxed">
            You can upload up to 5 listings during the trial. After 21 days, your selected plan activates
            and you&apos;ll be prompted to pay via Mpesa or card to continue listing.
          </p>
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-2 gap-3 mb-2">
        {PLANS.map((plan) => (
          <button
            key={plan.id}
            type="button"
            onClick={() => setSelectedPlan(plan.id)}
            className="relative flex flex-col items-start p-5 rounded-[6px] border text-left
                       transition-all duration-200 cursor-pointer"
            style={{
              borderColor: selectedPlan === plan.id ? plan.color : "rgba(255,255,255,0.07)",
              backgroundColor: selectedPlan === plan.id ? `${plan.color}08` : "rgba(255,255,255,0.02)",
            }}
          >
            {plan.recommended && (
              <span
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 font-sans text-[10px]
                           tracking-[0.06em] uppercase px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: "#C9A84C", color: "#0F0F0F" }}
              >
                Popular
              </span>
            )}
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-all"
                style={{
                  borderColor: selectedPlan === plan.id ? plan.color : "rgba(255,255,255,0.2)",
                  backgroundColor: selectedPlan === plan.id ? plan.color : "transparent",
                }}
              >
                {selectedPlan === plan.id && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0F0F0F]" />
                )}
              </div>
              <span
                className="font-sans text-[13px] font-medium"
                style={{ color: selectedPlan === plan.id ? "#F0EDE6" : "#8A8680" }}
              >
                {plan.name}
              </span>
            </div>
            <p
              className="font-serif text-[22px] font-light mb-0.5"
              style={{ color: selectedPlan === plan.id ? plan.color : "#8A8680" }}
            >
              {plan.price}
              <span className="font-sans text-[11px] ml-1" style={{ color: "#5A5750" }}>{plan.period}</span>
            </p>
            <p className="font-sans text-[11px] text-[#5A5750] mb-3">{plan.listings}</p>
            <ul className="flex flex-col gap-1.5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-1.5 font-sans text-[11px]"
                  style={{ color: selectedPlan === plan.id ? "#8A8680" : "#3A3A3A" }}>
                  <Check size={10} strokeWidth={3}
                    style={{ color: selectedPlan === plan.id ? plan.color : "#3A3A3A" }} />
                  {f}
                </li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <p className="font-sans text-[11px] text-[#3A3A3A] text-center mb-0">
        You can change your plan at any time from your dashboard.
      </p>

      <NavButtons currentStep={3} onNext={onNext} nextLabel="Continue" />
    </motion.div>
  );
}

