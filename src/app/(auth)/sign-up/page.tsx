"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Loader2, Mail, Lock, User, Building2, Search } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

type UIRole = "buyer" | "agent";

export default function SignUpPage() {
  const router = useRouter();

  const [role,          setRole]          = useState<UIRole>("buyer");
  const [showPass,      setShowPass]      = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "apple" | null>(null);
  const [error,         setError]         = useState("");
  const [formData,      setFormData]      = useState({ name: "", email: "", password: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // better-auth additionalFields (role, phone) are passed at the top level
    // of signUp.email() — inferAdditionalFields in auth-client.ts makes this type-safe
    await signUp.email(
      {
        name:     formData.name,
        email:    formData.email,
        password: formData.password,
        role:     role === "agent" ? "AGENT" : "USER",
      },
      {
        onSuccess: () => {
          if (role === "agent") router.push("/dashboard");
          else                  router.push("/properties");
        },
        onError: (ctx:any) => {
          setError(ctx.error?.message ?? "Could not create account. Please try again.");
          setLoading(false);
        },
      }
    );
  }

  async function handleSocial(provider: "google" | "apple") {
    setError("");
    setSocialLoading(provider);
    await signIn.social(
      { provider, callbackURL: "/properties" },
      { 
        onError: (ctx:any) => {
          setError(ctx.error?.message ?? `${provider} sign-in failed.`);
          setSocialLoading(null);
        },
      }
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
        <h1 className="font-serif text-[36px] font-light text-[#F0EDE6] leading-tight mb-2">
          Create account
        </h1>
        <p className="font-sans text-sm font-light text-[#5A5750]">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-[#C9A84C] hover:text-[#E2C47A] transition-colors duration-200 no-underline">
            Sign in
          </Link>
        </p>
      </motion.div>

      {/* Role selector */}
      <motion.div variants={itemVariants} className="mb-6">
        <p className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750] mb-2.5">
          I am a
        </p>
        <div className="grid grid-cols-2 gap-3">
          {([
            { value: "buyer", label: "Buyer / Renter",  desc: "I'm looking for a property", Icon: Search   },
            { value: "agent", label: "Agent / Owner",   desc: "I want to list properties",  Icon: Building2 },
          ] as const).map(({ value, label, desc, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className="relative flex flex-col items-start gap-1 p-4 rounded-[4px] border cursor-pointer
                         text-left transition-all duration-200 bg-transparent hover:border-[rgba(201,168,76,0.3)]"
              style={{ borderColor: role === value ? "rgba(201,168,76,0.5)" : "rgba(240,237,230,0.08)" }}
            >
              {role === value && (
                <motion.span
                  layoutId="role-highlight"
                  className="absolute inset-0 rounded-[4px] border border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.06)]"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={18} strokeWidth={1.5} className="relative z-[1]"
                style={{ color: role === value ? "#C9A84C" : "#5A5750" }} />
              <span className="relative z-[1] font-sans text-[13px] font-medium leading-tight"
                style={{ color: role === value ? "#F0EDE6" : "#8A8680" }}>
                {label}
              </span>
              <span className="relative z-[1] font-sans text-[11px] font-light leading-tight"
                style={{ color: role === value ? "#8A8680" : "#5A5750" }}>
                {desc}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Social logins */}
      <motion.div variants={itemVariants} className="flex flex-col gap-3 mb-6">
        <Button type="button" onClick={() => handleSocial("google")} disabled={!!socialLoading || loading}
          className="w-full h-11 font-sans text-[13px] font-normal text-[#8A8680]
                     bg-transparent border border-white/[0.1] hover:border-white/[0.2]
                     hover:bg-white/[0.04] hover:text-[#F0EDE6] gap-3 transition-all duration-200">
          {socialLoading === "google" ? <Loader2 size={14} className="animate-spin" /> : <GoogleIcon />}
          Continue with Google
        </Button>
        <Button type="button" onClick={() => handleSocial("apple")} disabled={!!socialLoading || loading}
          className="w-full h-11 font-sans text-[13px] font-normal text-[#8A8680]
                     bg-transparent border border-white/[0.1] hover:border-white/[0.2]
                     hover:bg-white/[0.04] hover:text-[#F0EDE6] gap-3 transition-all duration-200">
          {socialLoading === "apple" ? <Loader2 size={14} className="animate-spin" /> : <AppleIcon />}
          Continue with Apple
        </Button>
      </motion.div>

      <motion.div variants={itemVariants} className="flex items-center gap-3 mb-6">
        <Separator className="flex-1 bg-white/[0.08]" />
        <span className="font-sans text-[11px] text-[#5A5750] tracking-[0.08em] uppercase shrink-0">or</span>
        <Separator className="flex-1 bg-white/[0.08]" />
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Full name */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            Full name
          </Label>
          <div className="relative">
            <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
            <Input id="name" type="text" value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Jane Mwangi" required autoComplete="name"
              className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200" />
          </div>
        </motion.div>

        {/* Email */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            Email address
          </Label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
            <Input id="email" type="email" value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com" required autoComplete="email"
              className="pl-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200" />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="font-sans text-[12px] font-medium tracking-[0.06em] uppercase text-[#5A5750]">
            Password
          </Label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]" strokeWidth={1.5} />
            <Input id="password" type={showPass ? "text" : "password"} value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Min. 8 characters" required minLength={8} autoComplete="new-password"
              className="pl-10 pr-10 h-11 bg-[#1E1E1E] border-white/[0.1] text-[#F0EDE6]
                         font-sans text-sm font-light placeholder:text-[#5A5750]
                         focus:border-[rgba(201,168,76,0.4)] focus:ring-0 rounded-[4px] transition-colors duration-200" />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A5750]
                         hover:text-[#8A8680] bg-transparent border-none cursor-pointer transition-colors duration-200"
              aria-label={showPass ? "Hide password" : "Show password"}>
              {showPass ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
            </button>
          </div>
          <p className="font-sans text-[11px] text-[#5A5750]">
            Use at least 8 characters with a mix of letters and numbers.
          </p>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            className="font-sans text-[12px] text-red-400">
            {error}
          </motion.p>
        )}

        <motion.div variants={itemVariants} className="pt-2">
          <Button type="submit" disabled={loading || !!socialLoading}
            className="w-full h-11 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px]
                       font-semibold tracking-[0.04em] border border-[#C9A84C]
                       hover:bg-[#E2C47A] hover:border-[#E2C47A] disabled:opacity-60
                       disabled:cursor-not-allowed rounded-[4px] transition-all duration-200">
            {loading
              ? <Loader2 size={16} className="animate-spin" />
              : `Create ${role === "agent" ? "Agent " : ""}Account`
            }
          </Button>
        </motion.div>
      </form>

      <motion.p variants={itemVariants} className="mt-5 font-sans text-[11px] text-[#5A5750] leading-relaxed text-center">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200">Terms</Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-[#8A8680] hover:text-[#C9A84C] no-underline transition-colors duration-200">Privacy Policy</Link>.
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

