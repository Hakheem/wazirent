"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader2, MessageCircle } from "lucide-react";
import { createLead } from "@/actions/leads";

interface LeadButtonProps {
  listingId:       string;
  listingSlug:     string;
  agentFirstName:  string;
  isLoggedIn:      boolean;
  initialHasLead:  boolean;
  userRole:        string;
}

export default function LeadButton({
  listingId,
  listingSlug,
  agentFirstName,
  isLoggedIn,
  initialHasLead,
  userRole,
}: LeadButtonProps) {
  const router    = useRouter();
  const [hasLead, setHasLead] = useState(initialHasLead);
  const [loading, setLoading] = useState(false);

  // Agents shouldn't see this button but handle gracefully
  const isAgent = userRole === "AGENT" || userRole === "ADMIN";

  async function handleClick() {
    if (!isLoggedIn) {
      router.push(`/sign-in?redirect=/properties/${listingSlug}`);
      return;
    }

    if (hasLead || loading || isAgent) return;

    setLoading(true);

    const result = await createLead(listingId);

    setLoading(false);

    if (!result.ok) {
      if (result.error === "auth_required") {
        router.push(`/sign-in?redirect=/properties/${listingSlug}`);
        return;
      }
      toast.error(result.error);
      return;
    }

    if (result.alreadyExists) {
      setHasLead(true);
      toast.info("You've already sent an enquiry for this property.");
      return;
    }

    setHasLead(true);
    toast.success("Enquiry sent!", {
      description: `${agentFirstName} will be in touch with you soon.`,
      duration:    5000,
    });
  }

  if (isAgent) return null;

  return (
    <AnimatePresence mode="wait">
      {hasLead ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2.5 w-full h-14 rounded-[6px] font-sans text-[13px] font-semibold"
          style={{
            backgroundColor: "rgba(76,175,124,0.08)",
            border:          "1px solid rgba(76,175,124,0.25)",
            color:           "#4CAF7C",
          }}
        >
          <CheckCircle size={18} strokeWidth={1.8} />
          Enquiry sent — {agentFirstName} will be in touch
        </motion.div>
      ) : (
        <motion.button
          key="cta"
          type="button"
          onClick={handleClick}
          disabled={loading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-center gap-2.5 w-full h-14 rounded-[6px]
                     font-sans text-[13px] font-semibold cursor-pointer
                     bg-[#C9A84C] text-[#0F0F0F]
                     hover:bg-[#E2C47A] transition-all duration-200
                     disabled:opacity-70 disabled:cursor-not-allowed
                     border-none"
        >
          {loading
            ? <Loader2 size={18} className="animate-spin" />
            : (
              <>
                <MessageCircle size={18} strokeWidth={2} />
                {isLoggedIn ? "I want this one" : "Sign in to enquire"}
              </>
            )
          }
        </motion.button>
      )}
    </AnimatePresence>
  );
}

