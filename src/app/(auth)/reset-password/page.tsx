"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden:   {},
  visible:  { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden:   { opacity: 0, y: 16 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

// ── Password strength ─────────────────────────────────────────────────────────
function getStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8)           score++;
  if (pw.length >= 12)          score++;
  if (/[A-Z]/.test(pw))        score++;
  if (/[0-9]/.test(pw))        score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: "Weak",   color: "#ef4444" };
  if (score <= 3) return { score, label: "Fair",   color: "#f59e0b" };
  if (score === 4) return { score, label: "Good",  color: "#84cc16" };
  return              { score, label: "Strong", color: "#22c55e" };
}

const REQUIREMENTS = [
  { label: "At least 8 characters",  test: (p: string) => p.length >= 8          },
  { label: "One uppercase letter",   test: (p: string) => /[A-Z]/.test(p)        },
  { label: "One number",             test: (p: string) => /[0-9]/.test(p)        },
  { label: "One special character",  test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

// ── Inner form (needs useSearchParams so must be inside Suspense) ─────────────
function ResetPasswordForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const token        = searchParams.get("token") ?? "";
  const email        = searchParams.get("email") ?? "";

  const [password,    setPassword]    = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [success,     setSuccess]     = useState(false);
  const [error,       setError]       = useState("");

  const strength       = getStrength(password);
  const passwordsMatch = password.length > 0 && confirm.length > 0 && password === confirm;
  const canSubmit      = strength.score >= 3 && passwordsMatch && !!token;

  // ── Guard: invalid token ────────────────────────────────────────────────
  if (!token || !email) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="flex flex-col"
      >
        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20
                        flex items-center justify-center mb-6">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
        <h2 className="font-serif text-[30px] font-light text-[#F0EDE6] mb-3">
          Invalid reset link
        </h2>
        <p className="font-sans text-sm text-[#5A5750] mb-6">
          This link is missing required information. Please request a new reset code.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 font-sans text-[13px]
                     text-[#C9A84C] hover:text-[#E2C47A] no-underline transition-colors duration-200"
        >
          <ArrowLeft size={14} strokeWidth={2} /> Request new code
        </Link>
      </motion.div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm)    { setError("Passwords do not match.");           return; }
    if (strength.score < 3)      { setError("Please choose a stronger password."); return; }

    setLoading(true);

    try {
      const res  = await fetch("/api/auth/reset-password-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, token, newPassword: password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Reset failed. The link may have expired.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/sign-in"), 2500);

    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  // ── Success state ─────────────────────────────────────────────────────────
  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="text-center flex flex-col items-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}
          className="w-16 h-16 bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.3)]
                     rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 size={28} stroke="#22c55e" strokeWidth={1.5} />
        </motion.div>
        <h1 className="font-serif text-[34px] font-light text-[#F0EDE6] leading-tight mb-3">
          Password reset!
        </h1>
        <p className="font-sans text-sm font-light text-[#5A5750] leading-relaxed mb-8 max-w-[300px]">
          Your password has been updated. Redirecting you to sign in…
        </p>
        <Button
          asChild
          className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                     font-semibold tracking-[0.04em] border border-[#C9A84C]
                     hover:bg-[#E2C47A] rounded-[4px] transition-all duration-200"
        >
          <Link href="/sign-in">Sign In Now</Link>
        </Button>
      </motion.div>
    );
  }

  // ── Main form ─────────────────────────────────────────────────────────────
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
          href="/verify-otp?context=reset"
          className="inline-flex items-center gap-2 font-sans text-[13px] text-[#5A5750]
                     hover:text-[#C9A84C] no-underline transition-colors duration-200"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back
        </Link>
      </motion.div>

      {/* Icon */}
      <motion.div
        variants={itemVariants}
        className="w-14 h-14 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.25)]
                   rounded-full flex items-center justify-center mb-6"
      >
        <ShieldCheck size={22} stroke="#C9A84C" strokeWidth={1.5} />
      </motion.div>

      {/* Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="font-serif text-[34px] font-light text-[#F0EDE6] leading-tight mb-2">
          Set new password
        </h1>
        <p className="font-sans text-sm font-light text-[#5A5750] leading-relaxed">
          Choose a strong password you haven&apos;t used before.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* New password */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label htmlFor="new-password" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            New password
          </Label>
          <div className="relative">
            <Input
              id="new-password"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              className="pr-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]
                         hover:text-[#8A8680] bg-transparent border-none cursor-pointer transition-colors"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>

          {/* Strength meter */}
          {password && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <div className="flex gap-1 mt-1.5 mb-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className="flex-1 h-[3px] rounded-full transition-all duration-300"
                    style={{ background: strength.score >= level ? strength.color : "rgba(240,237,230,0.08)" }}
                  />
                ))}
              </div>
              <p className="font-sans text-[11px]" style={{ color: strength.color }}>
                {strength.label} password
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Requirements */}
        {password && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 gap-1.5"
          >
            {REQUIREMENTS.map(({ label, test }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div
                  className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200"
                  style={{
                    background: test(password) ? "rgba(34,197,94,0.15)" : "rgba(240,237,230,0.06)",
                    border: `1px solid ${test(password) ? "rgba(34,197,94,0.4)" : "rgba(240,237,230,0.1)"}`,
                  }}
                >
                  {test(password) && (
                    <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span
                  className="font-sans text-[11px] transition-colors duration-200"
                  style={{ color: test(password) ? "#5A5750" : "#3A3730" }}
                >
                  {label}
                </span>
              </div>
            ))}
          </motion.div>
        )}

        {/* Confirm password */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-password" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            Confirm password
          </Label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              className="pr-10 h-11 bg-[#1E1E1E] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:ring-0 rounded-[4px] transition-all duration-200"
              style={{
                borderColor: confirm
                  ? passwordsMatch
                    ? "rgba(34,197,94,0.4)"
                    : "rgba(239,68,68,0.4)"
                  : "rgba(240,237,230,0.1)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]
                         hover:text-[#8A8680] bg-transparent border-none cursor-pointer transition-colors"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>
          {confirm && !passwordsMatch && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-sans text-[11px] text-red-400"
            >
              Passwords don&apos;t match
            </motion.p>
          )}
        </motion.div>

        {/* Error */}
        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-sans text-[12px] text-red-400">
            {error}
          </motion.p>
        )}

        <motion.div variants={itemVariants} className="pt-1">
          <Button
            type="submit"
            disabled={loading || !canSubmit}
            className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                       font-semibold tracking-[0.04em] border border-[#C9A84C]
                       hover:bg-[#E2C47A] disabled:opacity-40
                       disabled:cursor-not-allowed rounded-[4px] transition-all duration-200"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Reset Password"}
          </Button>
        </motion.div>
      </form>
    </motion.div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 size={20} className="animate-spin text-[#5A5750]" />
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}

