"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StepHeader } from "./StepHeader";
import { NavButtons } from "./NavButtons";
import { Upload, User } from "lucide-react";
import { EASE } from "../../../lib/constants";
import { ProfileState } from "../types";

interface ProfileStepProps {
  profile: ProfileState;
  setProfile: React.Dispatch<React.SetStateAction<ProfileState>>;
  error: string;
  onNext: () => void;
}

export function ProfileStep({ profile, setProfile, error, onNext }: ProfileStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfile((prev) => ({
        ...prev,
        photoFile: file,
        photoPreview: ev.target?.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div
      key="profile-step"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-8"
    >
      <StepHeader
        title="Your public profile"
        subtitle="This is what buyers see when they find your listings."
      />

      <div className="flex flex-col gap-6">
        {/* Photo upload */}
        <div className="flex flex-col gap-2">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            Profile photo <span className="text-red-400">*</span>
          </Label>

          <div className="flex items-center gap-5">
            {/* Preview circle */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-full border-2 border-dashed flex items-center justify-center
                         cursor-pointer transition-all duration-200 overflow-hidden shrink-0 group"
              style={{
                borderColor: profile.photoPreview ? "rgba(201,168,76,0.5)" : "rgba(255,255,255,0.12)",
                backgroundColor: profile.photoPreview ? "transparent" : "rgba(255,255,255,0.03)",
              }}
            >
              {profile.photoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <User size={26} strokeWidth={1} className="text-[#3A3A3A] group-hover:text-[#5A5750] transition-colors" />
              )}
            </div>

            {/* Upload area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 border border-dashed border-white/[0.1] rounded-[6px] p-5
                         flex flex-col items-center justify-center gap-2 cursor-pointer
                         hover:border-[rgba(201,168,76,0.3)] hover:bg-[rgba(201,168,76,0.03)]
                         transition-all duration-200"
            >
              <Upload size={18} strokeWidth={1.5} className="text-[#5A5750]" />
              <p className="font-sans text-[12px] text-[#5A5750] text-center">
                {profile.photoFile ? (
                  <span className="text-[#C9A84C]">{profile.photoFile.name}</span>
                ) : (
                  <>
                    <span className="text-[#8A8680]">Click to upload</span>
                    <br />
                    <span className="text-[11px]">JPG or PNG, max 5MB</span>
                  </>
                )}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </div>

          <p className="font-sans text-[11px] text-[#3A3A3A]">
            A clear, professional headshot builds trust with potential buyers and tenants.
          </p>
        </div>

        {/* Pitch */}
        <div className="flex flex-col gap-1.5">
          <Label className="font-sans text-[11px] font-medium tracking-[0.07em] uppercase text-[#5A5750]">
            Why should buyers choose you? <span className="text-red-400">*</span>
          </Label>
          <Textarea
            value={profile.pitch}
            onChange={(e) => setProfile({ ...profile, pitch: e.target.value })}
            placeholder="e.g. I've helped over 200 families find homes in Nairobi's best neighbourhoods. I specialise in quick off-plan deals and always negotiate the best price for my clients."
            rows={4}
            maxLength={300}
            className="bg-[#1A1A1A] border-white/[0.08] text-[#F0EDE6] font-sans text-sm
                       placeholder:text-[#3A3A3A] focus:border-[rgba(201,168,76,0.4)] focus:ring-0
                       rounded-[4px] resize-none leading-relaxed"
          />
          <p className="font-sans text-[11px] text-[#3A3A3A] text-right">
            {profile.pitch.length}/300
          </p>
        </div>
      </div>

      {error && <p className="mt-2 font-sans text-[12px] text-red-400">{error}</p>}
      <NavButtons currentStep={2} onNext={onNext} />
    </motion.div>
  );
}


