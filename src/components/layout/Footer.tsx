"use client";

import Link from "next/link";
import { motion, useInView, type Variants } from "framer-motion";
import { useRef } from "react";
import { Separator } from "@/components/ui/separator";
import { Home, Twitter, Instagram, Facebook, Linkedin } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FOOTER_LINKS: Record<string, { label: string; href: string; badge?: string }[]> = {
  Properties: [
    { label: "Houses for Sale",   href: "/properties?type=FOR_SALE" },
    { label: "Houses for Rent",   href: "/properties?type=FOR_RENT" },
    { label: "Short Lets",        href: "/properties?type=SHORT_LET" },
    { label: "Land & Plots",      href: "/properties?type=LAND_FOR_SALE" },
    { label: "Commercial Spaces", href: "/properties?type=COMMERCIAL" },
    { label: "Lease Listings",    href: "/properties?type=LEASE" },
  ],
  Company: [
    { label: "About WaziRent", href: "/about" },
    { label: "How It Works",   href: "/how-it-works" },
    { label: "For Agents",     href: "/agents/pricing", badge: "Free Trial" },
    { label: "Pricing",        href: "/pricing" },
    { label: "Blog",           href: "/blog" },
    { label: "Contact Us",     href: "/contact" },
  ],
  Support: [
    { label: "Help Center",      href: "/help" },
    { label: "Agent Guide",      href: "/help/agents" },
    { label: "Safety Tips",      href: "/safety" },
    { label: "Report a Listing", href: "/report" },
    { label: "Privacy Policy",   href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

const SOCIAL = [
  { label: "Twitter / X", href: "https://twitter.com/wazirent",         Icon: Twitter   },
  { label: "Instagram",   href: "https://instagram.com/wazirent",        Icon: Instagram },
  { label: "Facebook",    href: "https://facebook.com/wazirent",         Icon: Facebook  },
  { label: "LinkedIn",    href: "https://linkedin.com/company/wazirent", Icon: Linkedin  },
];

const LEGAL = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms",   href: "/terms"   },
  { label: "Cookies", href: "/cookies" },
];

// ─── Variants ─────────────────────────────────────────────────────────────────

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const colVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

const bottomVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.3, ease: "easeOut" as const } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function Footer() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const year = new Date().getFullYear();

  return (
    <footer
      ref={ref}
      role="contentinfo"
      aria-label="Site footer"
      className="bg-[#161616] border-t border-white/[0.07]"
    >
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: "WaziRent",
            description: "East Africa's premium property marketplace.",
            url: "https://wazirent.com",
            areaServed: ["Kenya", "Uganda", "Tanzania", "Rwanda"],
            sameAs: SOCIAL.map((s) => s.href),
          }),
        }}
      />

      <div className="max-w-[1400px] mx-auto px-6 pt-18 pb-9 md:px-12 lg:px-20">
        {/* ── Top grid ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1fr] gap-10 lg:gap-12 mb-16"
        >
          {/* Brand */}
          <motion.div variants={colVariants} className="flex flex-col">
            <Link href="/" aria-label="WaziRent home" className="inline-flex items-center gap-2.5 no-underline mb-5">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-[30px] h-[30px] bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F] shrink-0"
              >
                <Home size={14} strokeWidth={2} />
              </motion.div>
              <span className="font-serif text-[20px] font-medium text-[#F0EDE6]">
                Wazi<span className="text-[#C9A84C]">Rent</span>
              </span>
            </Link>

            <p className="font-sans text-[14px] font-light text-[#5A5750] leading-[1.8] max-w-[280px] mb-5">
              East Africa&apos;s most trusted property marketplace — connecting people with the spaces they deserve.
            </p>

            <address className="not-italic flex flex-col gap-1.5 mb-6">
              {[
                { href: "mailto:hello@wazirent.com", label: "hello@wazirent.com" },
                { href: "tel:+254700000000", label: "+254 700 000 000" },
              ].map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  className="font-sans text-[13px] text-[#5A5750] no-underline
                             hover:text-[#C9A84C] transition-colors duration-200"
                >
                  {label}
                </a>
              ))}
            </address>

            <div className="flex gap-2.5" aria-label="Social media links">
              {SOCIAL.map(({ label, href, Icon }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.08 }}
                  className="w-9 h-9 border border-white/[0.08] rounded flex items-center justify-center
                             text-[#5A5750] no-underline transition-colors duration-200
                             hover:text-[#C9A84C] hover:border-[rgba(201,168,76,0.3)] hover:bg-[rgba(201,168,76,0.08)]"
                >
                  <Icon size={15} strokeWidth={1.5} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <motion.nav key={title} variants={colVariants} aria-label={`${title} navigation`}>
              <p className="font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-[#C9A84C] mb-5">
                {title}
              </p>
              <ul className="flex flex-col gap-3 list-none m-0 p-0">
                {links.map(({ label, href, badge }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-2 font-sans text-[14px] font-light
                                 text-[#5A5750] no-underline transition-colors duration-200
                                 hover:text-[#F0EDE6]"
                    >
                      {label}
                      {badge && (
                        <span
                          className="font-sans text-[9px] font-semibold tracking-[0.08em] uppercase
                                         bg-[rgba(201,168,76,0.1)] text-[#C9A84C] px-1.5 py-[2px]
                                         rounded-[2px] border border-[rgba(201,168,76,0.22)]"
                        >
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </motion.div>

        {/* Divider */}
        <Separator className="bg-white/[0.07] mb-7" />

        {/* ── Bottom bar ── */}
        <motion.div
          variants={bottomVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap"
        >
          <p className="font-sans text-[13px] font-light text-[#5A5750]">
            &copy; {year}{" "}
            <Link href="/" className="text-[#C9A84C] no-underline">
              WaziRent
            </Link>
            . All rights reserved.
          </p>

          <div className="flex items-center gap-2 font-sans text-[13px] text-[#5A5750]">
            <span aria-hidden="true">🇰🇪</span>
            <span>Kenya · East Africa</span>
          </div>

          <nav aria-label="Legal links">
            <ul className="flex gap-6 list-none m-0 p-0">
              {LEGAL.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="font-sans text-[13px] font-light text-[#5A5750] no-underline
                               hover:text-[#F0EDE6] transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </motion.div>
      </div>
    </footer>
  );
}

