"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; 
import { Loader2, Lock, Eye, EyeOff } from "lucide-react";
import { resetPassword } from "@/lib/auth-client";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const item: Variants      = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

function ResetPasswordForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const token        = searchParams.get("token") ?? "";

  const [password,  setPassword]  = useState("");
  const [confirm,   setConfirm]   = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [done,      setDone]      = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (!token) {
      setError("Invalid or expired reset link. Please request a new one.");
      return;
    }

    setLoading(true);

    await resetPassword(
      { newPassword: password, token },
      {
        onSuccess: () => {
          setDone(true);
          setLoading(false);
          setTimeout(() => router.push("/sign-in"), 2000);
        },
        onError: (ctx:any) => {
          setError(ctx.error?.message ?? "Reset failed. The link may have expired.");
          setLoading(false);
        },
      }
    );
  }

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }} className="flex flex-col">
        <div className="w-12 h-12 rounded-full bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.3)]
                        flex items-center justify-center mb-6">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="font-serif text-[30px] font-light text-[#F0EDE6] mb-3">Password updated</h2>
        <p className="font-sans text-sm text-[#5A5750]">Redirecting you to sign in…</p>
      </motion.div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="flex flex-col">
      <motion.div variants={item} className="mb-8">
        <h1 className="font-serif text-[36px] font-light text-[#F0EDE6] leading-tight mb-2">
          New password
        </h1>
        <p className="font-sans text-sm font-light text-[#5A5750]">
          Choose a strong password for your account.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-0">
        <motion.div variants={item} className="flex flex-col gap-1.5 mb-4">
          <Label htmlFor="password" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            New password
          </Label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
            <Input id="password" type={showPass ? "text" : "password"} value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 characters"
              required minLength={8} autoComplete="new-password"
              className="pl-10 pr-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200" />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]
                         hover:text-[#8A8680] transition-colors duration-200 bg-transparent border-none cursor-pointer"
              aria-label={showPass ? "Hide" : "Show"}>
              {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>
        </motion.div>

        <motion.div variants={item} className="flex flex-col gap-1.5 mb-2">
          <Label htmlFor="confirm" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            Confirm password
          </Label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
            <Input id="confirm" type={showPass ? "text" : "password"} value={confirm}
              onChange={(e) => setConfirm(e.target.value)} placeholder="Same password again"
              required autoComplete="new-password"
              className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200" />
          </div>
        </motion.div>

        {error && (
          <p className="font-sans text-[12px] text-red-400 mt-2 mb-2">{error}</p>
        )}

        {!token && (
          <p className="font-sans text-[12px] text-[#5A5750] mt-2">
            Missing token.{" "}
            <Link href="/forgot-password" className="text-[#C9A84C] no-underline hover:text-[#E2C47A]">
              Request a new link
            </Link>
          </p>
        )}

        <motion.div variants={item} className="mt-6">
          <Button type="submit" disabled={loading || !token}
            className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                       font-semibold tracking-[0.04em] border border-[#C9A84C]
                       hover:bg-[#E2C47A] disabled:opacity-60 disabled:cursor-not-allowed
                       rounded-[4px] transition-all duration-200">
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Update Password"}
          </Button>
        </motion.div>
      </form>
    </motion.div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="font-sans text-sm text-[#5A5750]">Loading…</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

