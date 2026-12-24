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
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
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
      <motion.div variants={itemVariants} className="mb-8">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-2 font-sans text-[13px] text-ink-muted no-underline transition-colors duration-200 hover:text-gold-ink"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to Sign In
        </Link>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold-line bg-gold-soft"
      >
        <KeyRound size={22} className="text-gold-ink" strokeWidth={1.5} />
      </motion.div>

      {!sent ? (
        <>
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="mb-2 font-serif text-[34px] font-light leading-tight text-ink">
              Forgot password?
            </h1>
            <p className="font-sans text-sm leading-relaxed text-ink-muted">
              No worries. Enter your email and we&apos;ll send you a reset code.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
              <Label
                htmlFor="email"
                className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted"
              >
                Email address
              </Label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                  strokeWidth={1.5}
                />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="h-11 rounded-[4px] border-field bg-surface pl-10 font-sans text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-gold-ink focus:ring-0"
                />
              </div>
            </motion.div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-sans text-[12px] text-danger"
              >
                {error}
              </motion.p>
            )}

            <motion.div variants={itemVariants} className="pt-1">
              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-[4px] border border-gold bg-gold font-sans text-[13px] font-semibold tracking-[0.04em] text-ink transition-all duration-200 hover:bg-gold-light disabled:opacity-60"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : "Send Reset Code"}
              </Button>
            </motion.div>
          </form>
        </>
      ) : (
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <div className="mb-8">
            <h1 className="mb-2 font-serif text-[34px] font-light leading-tight text-ink">
              Code sent!
            </h1>
            <p className="font-sans text-sm leading-relaxed text-ink-muted">
              We sent a reset code to{" "}
              <span className="font-medium text-ink-soft">{email}</span>. Check your
              inbox and enter the code on the next screen.
            </p>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-[4px] border border-gold-line bg-gold-soft/60 px-4 py-3.5">
            <Mail size={16} className="mt-0.5 shrink-0 text-gold-ink" strokeWidth={1.5} />
            <p className="font-sans text-[13px] leading-relaxed text-ink-soft">
              Didn&apos;t receive it? Check your spam folder or{" "}
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setError("");
                }}
                className="cursor-pointer border-none bg-transparent p-0 font-sans text-[13px] font-medium text-gold-ink transition-colors duration-200 hover:text-brand-ink"
              >
                try a different email
              </button>
              .
            </p>
          </div>

          <Button
            type="button"
            onClick={handleContinue}
            className="h-11 w-full rounded-[4px] border border-gold bg-gold font-sans text-[13px] font-semibold tracking-[0.04em] text-ink transition-all duration-200 hover:bg-gold-light"
          >
            Enter Reset Code →
          </Button>
        </motion.div>
      )}

      <motion.p variants={itemVariants} className="mt-6 text-center font-sans text-[12px] text-ink-muted">
        Remember your password?{" "}
        <Link href="/sign-in" className="text-ink-soft no-underline transition-colors duration-200 hover:text-gold-ink">
          Sign in
        </Link>
      </motion.p>
    </motion.div>
  );
}
