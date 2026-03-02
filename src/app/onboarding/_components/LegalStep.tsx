"use client";

import { motion } from "framer-motion";
import { StepHeader } from "./StepHeader";
import { NavButtons } from "./NavButtons";
import { EASE } from "../../../lib/constants";

interface LegalStepProps {
  acceptedTerms: boolean;
  setAcceptedTerms: (accepted: boolean) => void;
  error: string;
  loading: boolean;
  onComplete: () => void;
}

export function LegalStep({ acceptedTerms, setAcceptedTerms, error, loading, onComplete }: LegalStepProps) {
  return (
    <motion.div
      key="legal"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
    >
      <StepHeader
        title="Terms & conditions"
        subtitle="Please read carefully before listing properties on WaziRent."
      />

      {/* Scroll box */}
      <div className="h-52 overflow-y-auto rounded-[4px] border border-white/[0.06] bg-[#0F0F0F] p-5 mb-5
                      font-sans text-[12px] text-[#8A8680] leading-relaxed space-y-3">
        <p className="text-[#F0EDE6] font-medium text-[13px]">WaziRent Agent Agreement</p>
        <p>By completing this onboarding, you agree to the following terms in full:</p>
        <p><strong className="text-[#F0EDE6]">1. Accurate listings.</strong> All property details, prices, and photos you submit must be truthful, accurate, and not misleading in any way.</p>
        <p><strong className="text-[#F0EDE6]">2. Authorisation.</strong> You confirm you are the property owner or have written authorisation from the owner to list and market the property.</p>
        <p><strong className="text-[#F0EDE6]">3. Legal compliance.</strong> You agree to comply with all applicable Kenyan laws including the Estate Agents Act (Cap 533), the Land Act 2012, and any county-level regulations.</p>
        <p><strong className="text-[#F0EDE6]">4. Professional conduct.</strong> You will respond to enquiries promptly, professionally, and without discrimination based on ethnicity, religion, gender, disability, or any other protected characteristic.</p>
        <p><strong className="text-[#F0EDE6]">5. Subscription fees.</strong> After your 21-day free trial, your selected plan will be activated. Continued use of the platform requires timely payment. Unpaid accounts will have listings deactivated.</p>
        <p><strong className="text-[#F0EDE6]">6. Content moderation.</strong> WaziRent reserves the right to reject, edit, or permanently remove any listing that violates our quality standards or policies, without refund or prior notice.</p>
        <p><strong className="text-[#F0EDE6]">7. Lead data.</strong> Contact details provided by potential buyers or tenants are shared exclusively for completing the relevant property transaction. Using this data for unrelated marketing is strictly prohibited and may result in account termination.</p>
        <p><strong className="text-[#F0EDE6]">8. Liability.</strong> WaziRent is a marketplace platform. We do not guarantee the completion of any transaction and are not liable for disputes between agents and clients.</p>
        <p><strong className="text-[#F0EDE6]">9. Amendments.</strong> WaziRent may update these terms at any time. You will be notified of material changes. Continued use of the platform after notification constitutes acceptance.</p>
      </div>

      {/* Checkbox */}
      <label className="flex items-start gap-3 cursor-pointer mb-6">
        <div
          onClick={() => setAcceptedTerms(!acceptedTerms)}
          className="mt-0.5 w-5 h-5 rounded-[3px] border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer"
          style={{
            borderColor: acceptedTerms ? "#C9A84C" : "rgba(255,255,255,0.15)",
            backgroundColor: acceptedTerms ? "#C9A84C" : "transparent",
          }}
        >
          {acceptedTerms && (
            <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
              <path d="M1 4L4 7.5L10 1" stroke="#0F0F0F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className="font-sans text-[13px] text-[#8A8680] leading-snug">
          I have read, understood, and agree to the WaziRent Agent Terms & Conditions.
          I confirm that all information I have provided is accurate.
        </span>
      </label>

      {error && <p className="mb-4 font-sans text-[12px] text-red-400">{error}</p>}

      <NavButtons
        currentStep={4}
        onNext={onComplete}
        nextLabel={loading ? "" : "Accept & Finish"}
        disabled={loading}
      />
    </motion.div>
  );
}

