"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

type SignInMode = "password" | "otp";

export default function SignInPage() {
  const [mode, setMode] = useState<SignInMode>("password");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: wire to better-auth
    await new Promise((r) => setTimeout(r, 1200));
    if (mode === "otp") setOtpSent(true);
    setLoading(false);
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-0"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="font-serif text-[36px] font-light text-[#F0EDE6] leading-tight mb-2">
          Welcome back
        </h1>
        <p className="font-sans text-sm font-light text-[#5A5750]">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-[#C9A84C] hover:text-[#E2C47A] transition-colors duration-200 no-underline">
            Create one
          </Link>
        </p>
      </motion.div>

      {/* Mode toggle */}
      <motion.div variants={itemVariants} className="flex bg-[#1E1E1E] rounded-[4px] p-1 mb-6 border border-white/[0.06]">
        {(["password", "otp"] as SignInMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setOtpSent(false); }}
            className="relative flex-1 py-2 font-sans text-[13px] font-medium tracking-[0.03em]
                       rounded-[3px] border-none cursor-pointer transition-colors duration-200 z-[1]"
            style={{ color: mode === m ? "#0F0F0F" : "#5A5750", background: "none" }}
          >
            {mode === m && (
              <motion.span
                layoutId="signin-mode"
                className="absolute inset-0 bg-[#C9A84C] rounded-[3px] z-[-1]"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            {m === "password" ? "Password" : "Email OTP"}
          </button>
        ))}
      </motion.div>

      {/* Social logins */}
      <motion.div variants={itemVariants} className="flex flex-col gap-3 mb-6">
        <Button
          type="button"
          variant="outline"
          className="w-full h-11 font-sans text-[13px] font-normal text-[#8A8680]
                     bg-transparent border border-white/[0.1] hover:border-white/[0.2]
                     hover:bg-white/[0.04] hover:text-[#F0EDE6] gap-3 transition-all duration-200"
        >
          <GoogleIcon />
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full h-11 font-sans text-[13px] font-normal text-[#8A8680]
                     bg-transparent border border-white/[0.1] hover:border-white/[0.2]
                     hover:bg-white/[0.04] hover:text-[#F0EDE6] gap-3 transition-all duration-200"
        >
          <AppleIcon />
          Continue with Apple
        </Button>
      </motion.div>

      {/* Divider */}
      <motion.div variants={itemVariants} className="flex items-center gap-3 mb-6">
        <Separator className="flex-1 bg-white/[0.08]" />
        <span className="font-sans text-[11px] text-[#5A5750] tracking-[0.08em] uppercase shrink-0">
          or
        </span>
        <Separator className="flex-1 bg-white/[0.08]" />
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-0">
        {mode === "password" ? (
          <>
            {/* Email */}
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5 mb-4">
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
                  className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                             font-sans text-sm font-light placeholder:text-[#5A5750]
                             focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]
                             transition-colors duration-200"
                />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5 mb-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
                  Password
                </Label>
                <Link href="/forgot-password"
                  className="font-sans text-[12px] text-[#5A5750] hover:text-[#C9A84C] no-underline transition-colors duration-200">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="pl-10 pr-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                             font-sans text-sm font-light placeholder:text-[#5A5750]
                             focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]
                             transition-colors duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]
                             hover:text-[#8A8680] transition-colors duration-200 bg-none border-none cursor-pointer"
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
                </button>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-6">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                           font-semibold tracking-[0.04em] border border-[#C9A84C]
                           hover:bg-[#E2C47A] hover:border-[#E2C47A] disabled:opacity-60
                           disabled:cursor-not-allowed rounded-[4px] transition-all duration-200"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : "Sign In"}
              </Button>
            </motion.div>
          </>
        ) : (
          <>
            {/* OTP mode */}
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5 mb-6">
              <Label htmlFor="otp-email" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
                Email address
              </Label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
                <Input
                  id="otp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={otpSent}
                  className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                             font-sans text-sm font-light placeholder:text-[#5A5750]
                             focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px]
                             disabled:opacity-50 transition-colors duration-200"
                />
              </div>
            </motion.div>

            {otpSent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="mb-4 px-4 py-3 bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)]
                           rounded-[4px] font-sans text-[13px] text-[#C9A84C] leading-relaxed"
              >
                A 6-digit code was sent to <strong>{email}</strong>. Check your inbox and enter it on the next screen.
              </motion.div>
            )}

            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                           font-semibold tracking-[0.04em] border border-[#C9A84C]
                           hover:bg-[#E2C47A] disabled:opacity-60 rounded-[4px] transition-all duration-200"
              >
                {loading
                  ? <Loader2 size={16} className="animate-spin" />
                  : otpSent ? "Resend Code" : "Send OTP Code"
                }
              </Button>
              {otpSent && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mt-3"
                >
                  <Link href="/verify-otp"
                    className="block w-full h-11 flex items-center justify-center
                               bg-transparent border border-[rgba(201,168,76,0.3)] text-[#C9A84C]
                               font-sans text-[13px] font-semibold tracking-[0.04em]
                               hover:border-[rgba(201,168,76,0.5)] hover:bg-[rgba(201,168,76,0.05)]
                               rounded-[4px] no-underline transition-all duration-200"
                  >
                    Enter OTP Code →
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </>
        )}
      </form>

      {/* Terms */}
      <motion.p variants={itemVariants} className="mt-6 font-sans text-[11px] text-[#5A5750] leading-relaxed text-center">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200">
          Privacy Policy
        </Link>.
      </motion.p>
    </motion.div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#F0EDE6" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.27.07 2.14.75 2.88.8 1.09-.22 2.14-.92 3.31-.84 1.41.12 2.48.67 3.17 1.76-2.9 1.73-2.2 5.47.4 6.57-.47 1.29-1.07 2.56-1.76 3.59zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
    </svg>
  );
}

