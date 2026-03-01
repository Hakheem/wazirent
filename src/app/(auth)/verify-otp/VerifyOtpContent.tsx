"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Mail } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const OTP_LENGTH     = 6;
const RESEND_SECONDS = 60;

const containerVariants: Variants = {
  hidden:   {},
  visible:  { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden:   { opacity: 0, y: 16 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};
const digitVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, y: 12 },
  visible: (i: number) => ({
    opacity: 1, scale: 1, y: 0,
    transition: { delay: 0.2 + i * 0.06, duration: 0.4, ease: EASE_OUT },
  }),
};

export default function VerifyOtpContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const email        = searchParams.get("email") ?? "";
  const context      = searchParams.get("context") ?? "reset"; // always "reset" for our flow

  const [digits,      setDigits]      = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [resendTimer, setResendTimer] = useState(RESEND_SECONDS);
  const [resending,   setResending]   = useState(false);
  const [success,     setSuccess]     = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const focusInput = (index: number) => inputRefs.current[index]?.focus();

  const handleChange = useCallback((index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setError("");
    setDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) focusInput(index + 1);
  }, []);

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        setDigits((prev) => { const n = [...prev]; n[index] = ""; return n; });
      } else if (index > 0) {
        focusInput(index - 1);
      }
    }
    if (e.key === "ArrowLeft"  && index > 0)             focusInput(index - 1);
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) focusInput(index + 1);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((d, i) => { next[i] = d; });
    setDigits(next);
    focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
    // Auto-submit if full OTP pasted
    if (pasted.length === OTP_LENGTH) submitOtp(pasted);
  };

  // ── Core verify call ────────────────────────────────────────────────────
  async function submitOtp(code: string) {
    if (code.length < OTP_LENGTH) return;
    setLoading(true);
    setError("");

    try {
      const res  = await fetch("/api/auth/verify-reset-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Invalid code. Please try again.");
        setDigits(Array(OTP_LENGTH).fill(""));
        setTimeout(() => focusInput(0), 50);
        setLoading(false);
        return;
      }

      setSuccess(true);
      // Give user a moment to see the success state, then redirect with token
      setTimeout(() => {
        router.push(
          `/reset-password?token=${encodeURIComponent(data.token)}&email=${encodeURIComponent(data.email)}`
        );
      }, 1000);

    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < OTP_LENGTH) { setError("Please enter all 6 digits."); return; }
    await submitOtp(code);
  }

  // ── Resend ──────────────────────────────────────────────────────────────
  async function handleResend() {
    setResending(true);
    setError("");

    try {
      await fetch("/api/auth/send-reset-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });
    } catch {
      // silently fail — user can try again
    }

    setResending(false);
    setResendTimer(RESEND_SECONDS);
    setDigits(Array(OTP_LENGTH).fill(""));
    setTimeout(() => focusInput(0), 50);
  }

  const isComplete = digits.every((d) => d !== "");

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-0"
    >
      {/* Back link */}
      <motion.div variants={itemVariants} className="mb-8">
        <Link
          href={context === "reset" ? "/forgot-password" : "/sign-in"}
          className="inline-flex items-center gap-2 font-sans text-[13px] text-[#5A5750]
                     hover:text-[#C9A84C] no-underline transition-colors duration-200"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to {context === "reset" ? "Forgot Password" : "Sign In"}
        </Link>
      </motion.div>

      {/* ── Success state ── */}
      {success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="w-16 h-16 bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.3)]
                       rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="2">
              <path d="M20 6L9 17L4 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
          <h2 className="font-serif text-[28px] font-light text-[#F0EDE6] mb-2">
            Verified!
          </h2>
          <p className="font-sans text-[14px] text-[#5A5750] mb-6">
            Taking you to reset your password…
          </p>
          <div className="flex justify-center">
            <Loader2 size={20} className="animate-spin text-[#C9A84C]" />
          </div>
        </motion.div>
      ) : (
        <>
          {/* Icon */}
          <motion.div
            variants={itemVariants}
            className="w-14 h-14 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)]
                       rounded-full flex items-center justify-center mb-6"
          >
            <Mail size={22} stroke="#C9A84C" strokeWidth={1.5} />
          </motion.div>

          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="font-serif text-[34px] font-light text-[#F0EDE6] leading-tight mb-2">
              Check your email
            </h1>
            <p className="font-sans text-sm font-light text-[#5A5750] leading-relaxed">
              We sent a 6-digit code to{" "}
              <span className="text-[#8A8680] font-normal break-all">{email}</span>.
              Enter it below to continue.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit}>
            {/* OTP boxes */}
            <motion.div
              variants={itemVariants}
              className="flex gap-2.5 mb-6"
              onPaste={handlePaste}
            >
              {digits.map((digit, i) => (
                <motion.div key={i} custom={i} variants={digitVariants} initial="hidden" animate="visible" className="flex-1">
                  <input
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onFocus={(e) => e.target.select()}
                    disabled={loading}
                    aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                    className="w-full aspect-square text-center font-serif text-[24px] font-medium
                               bg-[#1E1E1E] rounded-[4px] border outline-none
                               text-[#F0EDE6] caret-[#C9A84C] transition-all duration-200
                               disabled:opacity-50"
                    style={{
                      borderColor: error
                        ? "rgba(220,38,38,0.5)"
                        : digit
                          ? "rgba(201,168,76,0.5)"
                          : "rgba(240,237,230,0.1)",
                      boxShadow: digit && !error ? "0 0 0 1px rgba(201,168,76,0.15)" : "none",
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Error */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-sans text-[12px] text-red-400 mb-4"
              >
                {error}
              </motion.p>
            )}

            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                disabled={loading || !isComplete}
                className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                           font-semibold tracking-[0.04em] border border-[#C9A84C]
                           hover:bg-[#E2C47A] disabled:opacity-40
                           disabled:cursor-not-allowed rounded-[4px] transition-all duration-200"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : "Verify Code"}
              </Button>
            </motion.div>
          </form>

          {/* Resend */}
          <motion.div variants={itemVariants} className="mt-5 text-center">
            {resendTimer > 0 ? (
              <p className="font-sans text-[13px] text-[#5A5750]">
                Resend code in{" "}
                <span className="text-[#8A8680] font-medium tabular-nums">
                  {String(Math.floor(resendTimer / 60)).padStart(2, "0")}:
                  {String(resendTimer % 60).padStart(2, "0")}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-sans text-[13px] text-[#C9A84C] hover:text-[#E2C47A]
                           bg-transparent border-none cursor-pointer transition-colors duration-200
                           disabled:opacity-50"
              >
                {resending ? "Sending…" : "Resend code"}
              </button>
            )}
          </motion.div>

          <motion.p variants={itemVariants} className="mt-3 text-center font-sans text-[12px] text-[#5A5750]">
            Wrong email?{" "}
            <Link
              href="/forgot-password"
              className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200"
            >
              Go back and change it
            </Link>
          </motion.p>
        </>
      )}
    </motion.div>
  );
}

