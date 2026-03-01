"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

interface NavButtonsProps {
  currentStep: number;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  disabled?: boolean;
}

export function NavButtons({
  currentStep,
  onNext,
  onBack,
  nextLabel = "Continue",
  disabled = false,
}: NavButtonsProps) {
  return (
    <div className={`flex gap-3 mt-8 ${currentStep === 0 ? "" : ""}`}>
      {currentStep > 0 && onBack && (
        <Button
          variant="outline"
          onClick={onBack}
          className="h-11 px-5 font-sans text-[13px] text-[#8A8680] border-white/[0.1]
                     bg-transparent hover:border-white/20 hover:text-[#F0EDE6] rounded-[4px] cursor-pointer gap-2"
        >
          <ArrowLeft size={14} />
          Back
        </Button>
      )}
      <Button
        onClick={onNext}
        disabled={disabled}
        className="flex-1 h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                   tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer
                   disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {disabled ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <>
            {nextLabel} <ArrowRight size={14} strokeWidth={2} />
          </>
        )}
      </Button>
    </div>
  );
}

