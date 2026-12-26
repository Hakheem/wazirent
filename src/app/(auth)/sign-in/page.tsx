"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { signIn } from "@/lib/auth-client";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

type AuthCallbackContext = {
  data?: {
    user?: {
      role?: string;
    };
  };
  error?: {
    message?: string;
  };
};

type FieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignIn(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) errors.email = "Email address is required.";
  else if (!EMAIL_RE.test(trimmedEmail)) errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Password is required.";

  return errors;
}

export default function SignInPage() {
  const router = useRouter();

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const errors = validateSignIn(email, password);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);

    const result = await signIn.email(
      { email: email.trim(), password },
      {
        onSuccess: (ctx: AuthCallbackContext) => {
          const role = ctx.data?.user?.role;
          if (role === "ADMIN") router.push("/admin");
          else if (role === "AGENT") router.push("/dashboard");
          else router.push("/properties");
        },
        onError: (ctx: AuthCallbackContext) => {
          setError(ctx.error?.message ?? "Invalid email or password.");
          setLoading(false);
        },
      },
    );

    if (result?.data) setLoading(false);
  }

  async function handleSocial(provider: "google" | "apple") {
    setError("");
    setSocialLoading(provider);
    await signIn.social(
      { provider, callbackURL: "/properties" },
      {
        onError: (ctx: AuthCallbackContext) => {
          setError(ctx.error?.message ?? `${provider} sign-in failed.`);
          setSocialLoading(null);
        },
      },
    );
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
        <h1 className="mb-2 font-serif text-[36px] font-light leading-tight text-ink">
          Welcome back
        </h1>
        <p className="font-sans text-sm text-ink-muted">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-gold-ink no-underline transition-colors duration-200 hover:text-brand-ink"
          >
            Create one
          </Link>
        </p>
      </motion.div>

      {/* Socials */}
      <motion.div variants={itemVariants} className="mb-6 flex flex-col gap-3">
        <Button
          type="button"
          onClick={() => handleSocial("google")}
          disabled={!!socialLoading || loading}
          className="h-11 w-full gap-3 border border-line bg-surface font-sans text-[13px] font-normal text-ink-soft shadow-card transition-all duration-200 hover:border-gold-line hover:bg-gold-soft/40 hover:text-ink"
        >
          {socialLoading === "google" ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </Button>

        <Button
          type="button"
          onClick={() => handleSocial("apple")}
          disabled={!!socialLoading || loading}
          className="h-11 w-full gap-3 border border-line bg-surface font-sans text-[13px] font-normal text-ink-soft shadow-card transition-all duration-200 hover:border-gold-line hover:bg-gold-soft/40 hover:text-ink"
        >
          {socialLoading === "apple" ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <AppleIcon />
          )}
          Continue with Apple
        </Button>
      </motion.div>

      <motion.div variants={itemVariants} className="mb-6 flex items-center gap-3">
        <Separator className="flex-1 bg-line" />
        <span className="shrink-0 font-sans text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          or
        </span>
        <Separator className="flex-1 bg-line" />
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-0">
        <motion.div variants={itemVariants} className="mb-4 flex flex-col gap-1.5">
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
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={!!fieldErrors.email}
              className={`h-11 rounded-[4px] border-field bg-surface pl-10 font-sans text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-gold-ink focus:ring-0 ${
                fieldErrors.email ? "border-danger focus:border-danger" : ""
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="font-sans text-[12px] text-danger">{fieldErrors.email}</p>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="mb-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-ink-muted"
            >
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="font-sans text-[12px] text-ink-muted no-underline transition-colors duration-200 hover:text-gold-ink"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.5}
            />
            <Input
              id="password"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="••••••••"
              autoComplete="current-password"
              aria-invalid={!!fieldErrors.password}
              className={`h-11 rounded-[4px] border-field bg-surface pl-10 pr-10 font-sans text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-gold-ink focus:ring-0 ${
                fieldErrors.password ? "border-danger focus:border-danger" : ""
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-ink-muted transition-colors duration-200 hover:text-ink"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="font-sans text-[12px] text-danger">{fieldErrors.password}</p>
          )}
        </motion.div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 font-sans text-[12px] text-danger"
          >
            {error}
          </motion.p>
        )}

        <motion.div variants={itemVariants} className="mt-6">
          <Button
            type="submit"
            disabled={loading || !!socialLoading}
            className="h-11 w-full rounded-[4px] border border-gold bg-gold font-sans text-[13px] font-semibold tracking-[0.04em] text-ink transition-all duration-200 hover:border-gold-light hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Sign In"}
          </Button>
        </motion.div>
      </form>

      <motion.p variants={itemVariants} className="mt-6 text-center font-sans text-[11px] leading-relaxed text-ink-muted">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="text-ink-soft no-underline transition-colors duration-200 hover:text-gold-ink">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-ink-soft no-underline transition-colors duration-200 hover:text-gold-ink">
          Privacy Policy
        </Link>
        .
      </motion.p>
    </motion.div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.27.07 2.14.75 2.88.8 1.09-.22 2.14-.92 3.31-.84 1.41.12 2.48.67 3.17 1.76-2.9 1.73-2.2 5.47.4 6.57-.47 1.29-1.07 2.56-1.76 3.59zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}
