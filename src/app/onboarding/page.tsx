"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Home } from "lucide-react";

import { StepProgress } from "./_components/StepProgress";
import { IdentityStep } from "./_components/IdentityStep";
import { ProfessionalStep } from "./_components/ProfessionalStep";
import { ProfileStep } from "./_components/ProfileStep";
import { PlanStep } from "./_components/PlanStep";
import { LegalStep } from "./_components/LegalStep";
import { SuccessStep } from "./_components/SuccessStep";

import { IdentityState, ProfessionalState, ProfileState } from "./types";

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [identity, setIdentity] = useState<IdentityState>({
    legalName: "",
    whatsapp: "",
    county: "",
    town: "",
  });

  const [professional, setProfessional] = useState<ProfessionalState>({
    agentType: "INDIVIDUAL",
    agencyName: "",
    earbLicense: "",
    yearsExperience: "",
    specialisations: [],
  });

  const [profile, setProfile] = useState<ProfileState>({
    pitch: "",
    photoFile: null,
    photoPreview: "",
  });

  const [selectedPlan, setSelectedPlan] = useState("PRO");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Validation
  function validateStep(): boolean {
    setError("");
    if (step === 0) {
      if (!identity.legalName.trim()) { setError("Legal name is required."); return false; }
      if (!identity.whatsapp.trim()) { setError("WhatsApp number is required."); return false; }
      if (!identity.county) { setError("Please select your county."); return false; }
      if (!identity.town.trim()) { setError("Town / city is required."); return false; }
    }
    if (step === 1) {
      if (professional.agentType === "AGENCY" && !professional.agencyName.trim()) {
        setError("Agency name is required."); return false;
      }
      if (!professional.yearsExperience) { setError("Please select your experience level."); return false; }
      if (professional.specialisations.length === 0) {
        setError("Select at least one specialisation."); return false;
      }
    }
    if (step === 2) {
      if (!profile.photoFile) { setError("A profile photo is required."); return false; }
      if (!profile.pitch.trim()) { setError("Please write a short pitch."); return false; }
    }
    if (step === 4) {
      if (!acceptedTerms) { setError("You must accept the terms to continue."); return false; }
    }
    return true;
  }

  function next() {
    if (!validateStep()) return;
    setStep((s) => s + 1);
  }

  function back() {
    setError("");
    setStep((s) => s - 1);
  }

  async function handleComplete() {
    if (!validateStep()) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/agent/complete-onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        legalName: identity.legalName,
        whatsapp: identity.whatsapp,
        county: identity.county,
        town: identity.town,
        agentType: professional.agentType,
        agencyName: professional.agencyName || null,
        earbLicense: professional.earbLicense || null,
        yearsExperience: professional.yearsExperience,
        specialisations: professional.specialisations,
        pitch: profile.pitch,
        selectedPlan,
        acceptedTerms: true,
      }),
    });

    const data = await res.json() as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setError(data.error ?? "Something went wrong.");
      setLoading(false);
      return;
    }
    setStep(5);
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col items-center justify-start padded py-12">
    

      <StepProgress currentStep={step} />

      {/* Card */}
      <div className="w-full max-w-[520px]">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <IdentityStep
              identity={identity}
              setIdentity={setIdentity}
              error={error}
              onNext={next}
            />
          )}

          {step === 1 && (
            <ProfessionalStep
              professional={professional}
              setProfessional={setProfessional}
              error={error}
              onNext={next}
            />
          )}

          {step === 2 && (
            <ProfileStep
              profile={profile}
              setProfile={setProfile}
              error={error}
              onNext={next}
            />
          )}

          {step === 3 && (
            <PlanStep
              selectedPlan={selectedPlan}
              setSelectedPlan={setSelectedPlan}
              onNext={next}
            />
          )}

          {step === 4 && (
            <LegalStep
              acceptedTerms={acceptedTerms}
              setAcceptedTerms={setAcceptedTerms}
              error={error}
              loading={loading}
              onComplete={handleComplete}
            />
          )}

          {step === 5 && <SuccessStep />}
        </AnimatePresence>
      </div>
    </div>
  );
}

