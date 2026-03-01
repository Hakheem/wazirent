"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { Home } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const panelVariants: Variants = {
  hidden: { opacity: 0, x: -32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

const formVariants: Variants = {
  hidden: { opacity: 0, x: 32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};
 
const QUOTES = [
  { text: "Your next home is one search away.", sub: "Thousands of verified listings across Kenya." },
  { text: "Property made simple.", sub: "Buy, rent, lease — all in one place." },
  { text: "Trusted by thousands.", sub: "Verified agents. Real properties." },
];

const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

interface AuthLayoutClientProps {
  children: React.ReactNode;
}

export default function AuthLayoutClient({ children }: AuthLayoutClientProps) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#0F0F0F]">
      {/* ── Left decorative panel (desktop only) ── */}
      <motion.div
        variants={panelVariants}
        initial="hidden"
        animate="visible"
        className="hidden lg:flex flex-col justify-between relative overflow-hidden
                   bg-gradient-to-br from-[#1a1208] via-[#110e06] to-[#0F0F0F]
                   p-12 border-r border-white/[0.06]"
      >
        {/* Geometric grid background */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(201,168,76,1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(201,168,76,1) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Large geometric accent */}
        <svg
          viewBox="0 0 400 400" fill="none"
          className="absolute -bottom-20 -right-20 w-[480px] h-[480px] opacity-[0.06]"
        >
          <circle cx="200" cy="200" r="190" stroke="#C9A84C" strokeWidth="0.8" />
          <circle cx="200" cy="200" r="140" stroke="#C9A84C" strokeWidth="0.8" />
          <circle cx="200" cy="200" r="90" stroke="#C9A84C" strokeWidth="0.8" />
          <line x1="10" y1="200" x2="390" y2="200" stroke="#C9A84C" strokeWidth="0.6" />
          <line x1="200" y1="10" x2="200" y2="390" stroke="#C9A84C" strokeWidth="0.6" />
          <line x1="54" y1="54" x2="346" y2="346" stroke="#C9A84C" strokeWidth="0.4" />
          <line x1="346" y1="54" x2="54" y2="346" stroke="#C9A84C" strokeWidth="0.4" />
          <polygon
            points="200,20 380,110 380,290 200,380 20,290 20,110"
            stroke="#C9A84C" strokeWidth="0.5" fill="none"
          />
        </svg>

        {/* Gold radial glow */}
        <div 
          className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-[0.08]"
          style={{ background: "radial-gradient(circle, #C9A84C 0%, transparent 70%)" }}
        />

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 no-underline relative z-[1]">
          <div className="w-9 h-9 bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F]">
            <Home size={17} strokeWidth={2} />
          </div>
          <span className="font-serif text-[24px] font-medium text-[#F0EDE6] tracking-[0.02em]">
            Wazi<span className="text-[#C9A84C]">Rent</span>
          </span>
        </Link>

        {/* Middle architectural illustration */}
        <div className="relative z-[1] flex flex-col items-center justify-center flex-1 py-16">
          <svg viewBox="0 0 280 220" fill="none" className="w-[260px] opacity-[0.18] mb-12">
            {/* Building 1 */}
            <rect x="20" y="80" width="60" height="130" stroke="#C9A84C" strokeWidth="1.2" />
            <rect x="30" y="95" width="14" height="18" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="52" y="95" width="14" height="18" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="30" y="125" width="14" height="18" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="52" y="125" width="14" height="18" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="38" y="165" width="24" height="45" stroke="#C9A84C" strokeWidth="1" />
            {/* Building 2 — tall */}
            <rect x="100" y="30" width="80" height="180" stroke="#C9A84C" strokeWidth="1.2" />
            <rect x="112" y="50" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="136" y="50" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="112" y="82" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="136" y="82" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="112" y="114" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="136" y="114" width="16" height="20" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="125" y="148" width="30" height="62" stroke="#C9A84C" strokeWidth="1" />
            {/* Building 3 */}
            <rect x="200" y="100" width="60" height="110" stroke="#C9A84C" strokeWidth="1.2" />
            <rect x="210" y="115" width="14" height="16" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="232" y="115" width="14" height="16" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="210" y="142" width="14" height="16" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="232" y="142" width="14" height="16" stroke="#C9A84C" strokeWidth="0.8" />
            <rect x="216" y="170" width="28" height="40" stroke="#C9A84C" strokeWidth="1" />
            {/* Ground line */}
            <line x1="0" y1="210" x2="280" y2="210" stroke="#C9A84C" strokeWidth="0.8" />
          </svg>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6, ease: EASE_OUT }}
            className="text-center"
          >
            <p className="font-serif text-[28px] font-light text-[#F0EDE6] leading-[1.2] mb-3 italic">
              &ldquo;{quote.text}&rdquo;
            </p>
            <p className="font-sans text-[13px] font-light text-[#5A5750] tracking-[0.04em]">
              {quote.sub}
            </p>
          </motion.div>
        </div>

        {/* Bottom stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="relative z-[1] flex gap-10"
        >
          {[
            { value: "2,400+", label: "Listings" },
            { value: "380+", label: "Agents" },
            { value: "12+", label: "Cities" },
          ].map(({ value, label }) => (
            <div key={label}>
              <div className="font-serif text-[22px] font-medium text-[#C9A84C] leading-none mb-1">
                {value}
              </div>
              <div className="font-sans text-[11px] uppercase tracking-[0.1em] text-[#5A5750]">
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Right: Form panel ── */}
      <motion.div
        variants={formVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col justify-center items-center
                   min-h-screen px-6 py-12 sm:px-10 md:px-16 lg:px-20"
      >
        {/* Mobile logo */}
        <Link href="/" className="flex lg:hidden items-center gap-2.5 no-underline mb-10">
          <div className="w-8 h-8 bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F]">
            <Home size={14} strokeWidth={2} />
          </div>
          <span className="font-serif text-[20px] font-medium text-[#F0EDE6]">
            Wazi<span className="text-[#C9A84C]">Rent</span>
          </span>
        </Link>

        <div className="w-full max-w-[420px]">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

