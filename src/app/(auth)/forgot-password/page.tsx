"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, Mail, KeyRound } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [error,   setError]   = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res  = await fetch("/api/auth/send-reset-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }

      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleContinue() {
    router.push(`/verify-otp?email=${encodeURIComponent(email)}&context=reset`);
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-0"
    >
      {/* Back */}
      <motion.div variants={itemVariants} className="mb-8">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-2 font-sans text-[13px] text-[#5A5750]
                     hover:text-[#C9A84C] no-underline transition-colors duration-200"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to Sign In
        </Link>
      </motion.div>

      {/* Icon */}
      <motion.div
        variants={itemVariants}
        className="w-14 h-14 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)]
                   rounded-full flex items-center justify-center mb-6"
      >
        <KeyRound size={22} stroke="#C9A84C" strokeWidth={1.5} />
      </motion.div>

      {!sent ? (
        <>
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="font-serif text-[34px] font-light text-[#F0EDE6] leading-tight mb-2">
              Forgot password?
            </h1>
            <p className="font-sans text-sm font-light text-[#5A5750] leading-relaxed">
              No worries. Enter your email and we&apos;ll send you a reset code.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
                Email address
              </Label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                             font-sans text-sm font-light placeholder:text-[#5A5750]
                             focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200"
                />
              </div>
            </motion.div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-sans text-[12px] text-red-400"
              >
                {error}
              </motion.p>
            )}

            <motion.div variants={itemVariants} className="pt-1">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                           font-semibold tracking-[0.04em] border border-[#C9A84C]
                           hover:bg-[#E2C47A] disabled:opacity-60 rounded-[4px] transition-all duration-200"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : "Send Reset Code"}
              </Button>
            </motion.div>
          </form>
        </>
      ) : (
        /* ── Sent state ── */
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <div className="mb-8">
            <h1 className="font-serif text-[34px] font-light text-[#F0EDE6] leading-tight mb-2">
              Code sent!
            </h1>
            <p className="font-sans text-sm font-light text-[#5A5750] leading-relaxed">
              We sent a reset code to{" "}
              <span className="text-[#8A8680] font-normal">{email}</span>.
              Check your inbox and enter the code on the next screen.
            </p>
          </div>

          {/* Info banner */}
          <div className="flex items-start gap-3 px-4 py-3.5 bg-[rgba(201,168,76,0.07)]
                          border border-[rgba(201,168,76,0.2)] rounded-[4px] mb-6">
            <Mail size={16} stroke="#C9A84C" strokeWidth={1.5} className="shrink-0 mt-0.5" />
            <p className="font-sans text-[13px] text-[#8A8680] leading-relaxed">
              Didn&apos;t receive it? Check your spam folder or{" "}
              <button
                type="button"
                onClick={() => { setSent(false); setError(""); }}
                className="text-[#C9A84C] hover:text-[#E2C47A] bg-transparent border-none
                           cursor-pointer p-0 font-sans text-[13px] transition-colors duration-200"
              >
                try a different email
              </button>.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleContinue}
            className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                       font-semibold tracking-[0.04em] border border-[#C9A84C]
                       hover:bg-[#E2C47A] rounded-[4px] transition-all duration-200"
          >
            Enter Reset Code →
          </Button>
        </motion.div>
      )}

      <motion.p variants={itemVariants} className="mt-6 text-center font-sans text-[12px] text-[#5A5750]">
        Remember your password?{" "}
        <Link href="/sign-in" className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200">
          Sign in
        </Link>
      </motion.p>
    </motion.div>
  );
}

