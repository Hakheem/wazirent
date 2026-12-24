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
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

function getStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: "Weak", color: "#B91C1C" };
  if (score <= 3) return { score, label: "Fair", color: "#B45309" };
  if (score === 4) return { score, label: "Good", color: "#4D7C0F" };
  return { score, label: "Strong", color: "#15803D" };
}

const REQUIREMENTS = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One number", test: (p: string) => /[0-9]/.test(p) },
  { label: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const strength = getStrength(password);
  const passwordsMatch = password.length > 0 && confirm.length > 0 && password === confirm;
  const canSubmit = strength.score >= 3 && passwordsMatch && !!token;

  if (!token || !email) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="flex flex-col"
      >
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-danger/30 bg-danger/10">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-danger"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
        <h2 className="mb-3 font-serif text-[30px] font-light text-ink">Invalid reset link</h2>
        <p className="mb-6 font-sans text-sm text-ink-muted">
          This link is missing required information. Please request a new reset code.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 font-sans text-[13px] font-medium text-gold-ink no-underline transition-colors duration-200 hover:text-brand-ink"
        >
          <ArrowLeft size={14} strokeWidth={2} /> Request new code
        </Link>
      </motion.div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (strength.score < 3) {
      setError("Please choose a stronger password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, newPassword: password }),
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

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-success/30 bg-success/10"
        >
          <CheckCircle2 size={28} className="text-success" strokeWidth={1.5} />
        </motion.div>
        <h1 className="mb-3 font-serif text-[34px] font-light leading-tight text-ink">
          Password reset!
        </h1>
        <p className="mb-8 max-w-[300px] font-sans text-sm text-ink-muted leading-relaxed">
          Your password has been updated. Redirecting you to sign in…
        </p>
        <Button
          asChild
          className="h-11 w-full rounded-[4px] border border-gold bg-gold font-sans text-[13px] font-semibold tracking-[0.04em] text-ink transition-all duration-200 hover:bg-gold-light"
        >
          <Link href="/sign-in">Sign In Now</Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-0"
    >
      <motion.div variants={itemVariants} className="mb-8">
        <Link
          href="/verify-otp?context=reset"
          className="inline-flex items-center gap-2 font-sans text-[13px] text-ink-muted no-underline transition-colors duration-200 hover:text-gold-ink"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back
        </Link>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold-line bg-gold-soft"
      >
        <ShieldCheck size={22} className="text-gold-ink" strokeWidth={1.5} />
      </motion.div>

      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="mb-2 font-serif text-[34px] font-light leading-tight text-ink">
          Set new password
        </h1>
        <p className="font-sans text-sm leading-relaxed text-ink-muted">
          Choose a strong password you haven&apos;t used before.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label
            htmlFor="new-password"
            className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted"
          >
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
              className="h-11 rounded-[4px] border-field bg-surface pr-10 font-sans text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-gold-ink focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-ink-muted transition-colors hover:text-ink"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>

          {password && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <div className="mb-1 mt-1.5 flex gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className="h-[3px] flex-1 rounded-full transition-all duration-300"
                    style={{
                      background: strength.score >= level ? strength.color : "var(--line)",
                    }}
                  />
                ))}
              </div>
              <p className="font-sans text-[11px] font-medium" style={{ color: strength.color }}>
                {strength.label} password
              </p>
            </motion.div>
          )}
        </motion.div>

        {password && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 gap-1.5"
          >
            {REQUIREMENTS.map(({ label, test }) => {
              const met = test(password);
              return (
                <div key={label} className="flex items-center gap-1.5">
                  <div
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                      met ? "border-success/50 bg-success/15" : "border-line bg-sunken"
                    }`}
                  >
                    {met && (
                      <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  <span
                    className={`font-sans text-[11px] transition-colors duration-200 ${
                      met ? "text-ink-soft" : "text-ink-faint"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label
            htmlFor="confirm-password"
            className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted"
          >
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
              className={`h-11 rounded-[4px] bg-surface pr-10 font-sans text-sm text-ink placeholder:text-ink-muted transition-all duration-200 focus:ring-0 ${
                confirm
                  ? passwordsMatch
                    ? "border-success"
                    : "border-danger"
                  : "border-field"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-ink-muted transition-colors hover:text-ink"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>
          {confirm && !passwordsMatch && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-sans text-[11px] text-danger"
            >
              Passwords don&apos;t match
            </motion.p>
          )}
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-sans text-[12px] text-danger">
            {error}
          </motion.p>
        )}

        <motion.div variants={itemVariants} className="pt-1">
          <Button
            type="submit"
            disabled={loading || !canSubmit}
            className="h-11 w-full rounded-[4px] border border-gold bg-gold font-sans text-[13px] font-semibold tracking-[0.04em] text-ink transition-all duration-200 hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-40"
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
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 size={20} className="animate-spin text-ink-muted" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

