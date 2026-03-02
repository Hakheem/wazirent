"use client";

import { Check } from "lucide-react";
import { STEPS } from "../../../lib/constants";

interface StepProgressProps {
  currentStep: number;
}

export function StepProgress({ currentStep }: StepProgressProps) {
  if (currentStep >= 5) return null;

  return (
    <div className="flex items-center gap-1.5 mb-10">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-1.5">
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold font-sans transition-all duration-300"
              style={{
                backgroundColor: currentStep > i ? "#C9A84C" : currentStep === i ? "rgba(201,168,76,0.2)" : "rgba(255,255,255,0.05)",
                color: currentStep > i ? "#0F0F0F" : currentStep === i ? "#C9A84C" : "#5A5750",
                border: currentStep === i ? "1px solid rgba(201,168,76,0.5)" : "none",
              }}
            >
              {currentStep > i ? <Check size={10} strokeWidth={3} /> : i + 1}
            </div>
            <span
              className="font-sans text-[10px] tracking-[0.04em] hidden sm:block"
              style={{ color: currentStep >= i ? "#8A8680" : "#3A3A3A" }}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className="w-6 sm:w-10 h-px mb-3 transition-colors duration-500"
              style={{ backgroundColor: currentStep > i ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.07)" }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
