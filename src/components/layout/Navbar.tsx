"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Plus, Home } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { label: "Buy",    href: "/properties?category=sale" },
  { label: "Rent",   href: "/properties?category=rent" },
  { label: "Lease",  href: "/properties?category=lease" },
  { label: "Land",   href: "/properties?category=land" },
];

// ─── Variants ─────────────────────────────────────────────────────────────────

const navVariants: Variants = {
  hidden:  { opacity: 0, y: -16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

const linkVariants: Variants = {
  hidden:  { opacity: 0, y: -8 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.15 + i * 0.07, duration: 0.4, ease: "easeOut" as const },
  }),
};

const mobileMenuVariants: Variants = {
  hidden:  { opacity: 0, x: "100%" },
  visible: { opacity: 1, x: 0,     transition: { duration: 0.4, ease: EASE_OUT } },
  exit:    { opacity: 0, x: "100%", transition: { duration: 0.3, ease: "easeIn" as const } },
};

const mobileLinkVariants: Variants = {
  hidden:  { opacity: 0, x: 24 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: 0.1 + i * 0.06, duration: 0.4, ease: "easeOut" as const },
  }),
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <motion.header
      variants={navVariants}
      initial="hidden"
      animate="visible"
      role="banner"
      className="fixed top-0 left-0 right-0 z-[1000] h-[72px] flex items-center justify-between padded
                 bg-[rgba(15,15,15,0.88)] backdrop-blur-xl border-b transition-colors duration-400"
      style={{ borderBottomColor: scrolled ? "rgba(201,168,76,0.18)" : "rgba(240,237,230,0.07)" }}
    >
      {/* Logo */}
      <Link href="/" aria-label="WaziRent — Home" className="flex items-center gap-2.5 no-underline">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="w-[34px] h-[34px] bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F] shrink-0"
        >
          <Home size={16} strokeWidth={2} />
        </motion.div>
        <span className="font-serif text-[22px] font-medium text-[#F0EDE6] tracking-[0.02em]">
          Wazi<span className="text-[#C9A84C]">Rent</span>
        </span>
      </Link>

      {/* Desktop nav */}
      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-9">
        {NAV_LINKS.map(({ label, href }, i) => (
          <motion.div key={label} custom={i} variants={linkVariants} initial="hidden" animate="visible">
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="relative no-underline font-sans text-[13px] font-normal tracking-[0.06em] uppercase
                         transition-colors duration-300 group"
              style={{ color: pathname === href ? "#C9A84C" : "#8A8680" }}
            >
              <span className="group-hover:text-[#F0EDE6] transition-colors duration-300">{label}</span>
              {pathname === href && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute -bottom-1 left-0 right-0 h-px bg-[#C9A84C]"
                />
              )}
            </Link>
          </motion.div>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="hidden md:block"
        >
          <Button variant="ghost" asChild
            className="font-sans text-[13px] font-normal tracking-[0.04em] text-[#8A8680]
                       border border-white/10 bg-transparent hover:text-[#F0EDE6] hover:border-[rgba(201,168,76,0.3)]"
          >
            <Link href="/sign-in">Sign In</Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="hidden md:block"
        >
          <Button asChild
            className="font-sans text-[13px] font-semibold tracking-[0.04em]
                       bg-[#C9A84C] text-[#0F0F0F] border border-[#C9A84C]
                       hover:bg-[#E2C47A] hover:border-[#E2C47A] gap-1.5"
          >
            <Link href="/sign-up">
              <Plus size={13} strokeWidth={2.5} />
              List Property
            </Link>
          </Button>
        </motion.div>

        {/* Mobile sheet */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu"
              className="lg:hidden text-[#8A8680] border border-white/10"
            >
              <Menu size={20} />
            </Button>
          </SheetTrigger>

          <AnimatePresence>
            {open && (
              <SheetContent
                side="right"
                className="border-none border-l border-white/[0.07] bg-[rgba(15,15,15,0.98)]
                           backdrop-blur-xl w-[min(360px,90vw)] p-0 flex flex-col"
              >
                <motion.div
                  variants={mobileMenuVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="flex flex-col justify-between h-full px-10 pt-20 pb-12"
                >
                  <ul className="flex flex-col m-0 p-0 list-none">
                    {NAV_LINKS.map(({ label, href }, i) => (
                      <motion.li
                        key={label}
                        custom={i}
                        variants={mobileLinkVariants}
                        initial="hidden"
                        animate="visible"
                        className="border-b border-white/[0.06]"
                      >
                        <Link
                          href={href}
                          onClick={() => setOpen(false)}
                          className="block py-5 font-serif text-[38px] font-light tracking-[0.01em]
                                     no-underline transition-colors duration-300
                                     hover:text-[#F0EDE6]"
                          style={{ color: pathname === href ? "#C9A84C" : "#5A5750" }}
                        >
                          {label}
                        </Link>
                      </motion.li>
                    ))}
                  </ul>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                    className="flex flex-col gap-3 pt-10"
                  >
                    <Button variant="outline" asChild
                      className="w-full h-12 font-sans text-[14px] font-normal tracking-[0.04em]
                                 text-[#8A8680] bg-transparent border border-white/[0.12]"
                    >
                      <Link href="/sign-in">Sign In</Link>
                    </Button>
                    <Button asChild
                      className="w-full h-12 font-sans text-[14px] font-semibold tracking-[0.04em]
                                 bg-[#C9A84C] text-[#0F0F0F] hover:bg-[#E2C47A]"
                    >
                      <Link href="/list-property">List Property</Link>
                    </Button>
                  </motion.div>
                </motion.div>
              </SheetContent>
            )}
          </AnimatePresence>
        </Sheet>
      </div>
    </motion.header>
  );
}

