"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import { EASE } from "../../../lib/constants";

export function SuccessStep() {
  const router = useRouter();

  return (
    <motion.div
      key="done"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="bg-[#141414] border border-white/[0.07] rounded-[8px] p-10 min-h-screen m-auto  text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 20 }}
        className="w-20 h-20 rounded-full bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)]
                   flex items-center justify-center mx-auto mb-6"
      >
        <CheckCircle size={36} strokeWidth={1.2} className="text-[#C9A84C]" />
      </motion.div>

      <h1 className="font-serif text-[32px] font-light text-[#F0EDE6] mb-2">You&apos;re all set</h1>
      <p className="font-sans text-[13px] text-[#5A5750] mb-2 max-w-[320px] mx-auto leading-relaxed">
        Your agent profile is live. Your 21-day free trial has started — you can upload up to 5 listings right now.
      </p>
      <p className="font-sans text-[12px] mb-8"
        style={{ color: "rgba(201,168,76,0.7)" }}>
        Listings go live after admin review, usually within a few hours.
      </p>

      <Button
        onClick={() => router.push("/dashboard")}
        className="w-full h-12 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                   tracking-[0.04em] hover:bg-[#E2C47A] rounded-[4px] gap-2 cursor-pointer"
      >
        Go to Dashboard <ArrowRight size={14} strokeWidth={2} />
      </Button>
    </motion.div>
  );
}

