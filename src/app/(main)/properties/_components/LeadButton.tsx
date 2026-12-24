"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader2, MessageCircle } from "lucide-react";
import { createLead } from "@/actions/leads";

interface LeadButtonProps {
  listingId: string;
  listingSlug: string;
  agentFirstName: string;
  isLoggedIn: boolean;
  initialHasLead: boolean;
  userRole: string;
}

export default function LeadButton({
  listingId,
  listingSlug,
  agentFirstName,
  isLoggedIn,
  initialHasLead,
  userRole,
}: LeadButtonProps) {
  const router = useRouter();
  const [hasLead, setHasLead] = useState(initialHasLead);
  const [loading, setLoading] = useState(false);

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
      duration: 5000,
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
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-600/10 px-3 text-xs font-semibold text-emerald-700"
        >
          <CheckCircle size={16} />
          <span className="truncate">Enquiry sent to {agentFirstName}</span>
        </motion.div>
      ) : (
        <motion.button
          key="cta"
          type="button"
          onClick={handleClick}
          disabled={loading}
          whileTap={{ scale: 0.98 }}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-gold px-4 text-xs font-semibold text-ink transition-colors hover:bg-gold-light disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <>
              <MessageCircle size={15} />
              <span>{isLoggedIn ? "I want this one" : "Sign in to enquire"}</span>
            </>
          )}
        </motion.button>
      )}
    </AnimatePresence>
  );
}
