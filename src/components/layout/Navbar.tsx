"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Menu, Plus, User, LogOut, LayoutDashboard, Bookmark } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import Image from "next/image";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { label: "Buy",   href: "/properties?category=sale"  },
  { label: "Rent",  href: "/properties?category=rent"  },
  { label: "Lease", href: "/properties?category=lease" },
  { label: "Land",  href: "/properties?category=land"  },
];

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
  visible: { opacity: 1, x: 0,      transition: { duration: 0.4, ease: EASE_OUT } },
  exit:    { opacity: 0, x: "100%", transition: { duration: 0.3, ease: "easeIn" as const } },
};
const mobileLinkVariants: Variants = {
  hidden:  { opacity: 0, x: 24 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: 0.1 + i * 0.06, duration: 0.4, ease: "easeOut" as const },
  }),
};

export default function Navbar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open,     setOpen]     = useState(false);

  const { data, isPending } = useSession();
  const user           = data?.user;
  const role           = (user as { role?: string })?.role ?? "USER";
  const isAgentOrAdmin = role === "AGENT" || role === "ADMIN";

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  const handleLogout = async () => {
    await signOut({ fetchOptions: { onSuccess: () => router.refresh() } });
  };

  return (
    <motion.header
      variants={navVariants}
      initial="hidden"
      animate="visible"
      role="banner"
      className="fixed top-0 left-0 right-0 z-[1000] h-[72px] padded
                 bg-[rgba(15,15,15,0.88)] backdrop-blur-xl border-b transition-colors duration-400"
      style={{ borderBottomColor: scrolled ? "rgba(201,168,76,0.18)" : "rgba(240,237,230,0.07)" }}
    >
      {/* Grid container - 3 columns with auto widths */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center h-full w-full">
        
        {/* Logo - left - fitted to header height */}
        <Link href="/" aria-label="WaziRent — Home" className="flex items-center h-full no-underline cursor-pointer justify-self-start">
          <motion.div
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.97 }}
            className="relative h-[48px] w-auto aspect-[440/150]"
          >
            <Image
              src='/logo.png'
              alt='wazirent logo'
              fill
              priority
              sizes="(max-width: 768px) 120px, 160px"
              className="object-contain object-left"
            />
          </motion.div>
        </Link>

        {/* Desktop nav - center */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center justify-center gap-9">
          {NAV_LINKS.map(({ label, href }, i) => (
            <motion.div key={label} custom={i} variants={linkVariants} initial="hidden" animate="visible">
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="relative no-underline font-sans text-[13px] font-normal tracking-[0.06em] uppercase
                           transition-colors duration-300 group cursor-pointer"
                style={{ color: pathname === href ? "#C9A84C" : "#8A8680" }}
              >
                <span className="group-hover:text-[#F0EDE6] transition-colors duration-300">{label}</span>
                {pathname === href && (
                  <motion.span layoutId="nav-underline" className="absolute -bottom-1 left-0 right-0 h-px bg-[#C9A84C]" />
                )}
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Right side actions */}
        <div className="flex items-center gap-3 lg:gap-4 justify-self-end">

          {/* Loading state - skeleton */}
          {isPending && (
            <>
              {/* Desktop skeleton */}
              <div className="hidden lg:flex items-center gap-3">
                <Skeleton className="h-9 w-20 bg-white/5 rounded-md" />
                <Skeleton className="h-9 w-28 bg-white/5 rounded-md" />
              </div>
              {/* Mobile skeleton */}
              <Skeleton className="lg:hidden h-10 w-10 bg-white/5 rounded-md" />
            </>
          )}

          {/* Unauthenticated — desktop only */}
          {!isPending && !user && (
            <div className="hidden lg:flex items-center gap-3">
              <Button variant="outline" asChild
                className="font-sans text-[13px] font-normal tracking-[0.04em] text-[#8A8680] h-9 cursor-pointer
                           border border-white/10 bg-transparent hover:border-[rgba(201,168,76,0.45)] hover:text-[#C9A84C] transition-all duration-200"
              >
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild
                className="font-sans text-[13px] font-semibold tracking-[0.04em] h-9 cursor-pointer
                           bg-[#C9A84C] text-[#0F0F0F] border border-[#C9A84C]
                           hover:bg-[#E2C47A] hover:border-[#E2C47A] gap-1.5"
              >
                <Link href="/sign-up">
                  <Plus size={13} strokeWidth={2.5} />
                  Get Started
                </Link>
              </Button>
            </div>
          )}

          {/* Authenticated */}
          {!isPending && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden lg:flex items-center gap-2.5 px-3 py-1 rounded-md
                                   border border-white/[0.1] hover:border-[rgba(201,168,76,0.35)]
                                   bg-white/[0.03] hover:bg-white/[0.05]
                                   transition-all duration-200 cursor-pointer outline-none focus:outline-none group">
                  <Avatar className="h-7 w-7 ring-1 ring-[#C9A84C]/40">
                    <AvatarImage src={user.image ?? ""} alt={user.name ?? ""} />
                    <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-[11px] font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start leading-none gap-0.5">
                    <span className="font-sans text-[13px] font-medium text-[#F0EDE6] group-hover:text-[#C9A84C] transition-colors duration-200">
                      {user.name?.split(" ")[0] ?? "Account"}
                    </span>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" sideOffset={14}
                className="w-52 border border-white/[0.08] text-[#F0EDE6] rounded-[6px] p-1 shadow-[0_8px_32px_rgba(0,0,0,0.6)] bg-[#1A1A1A]">

                {/* User info header */}
                <div className="flex items-center gap-3 px-3 py-3 mb-1">
                  <Avatar className="h-9 w-9 ring-1 ring-[#C9A84C]/30 shrink-0">
                    <AvatarImage src={user.image ?? ""} alt={user.name ?? ""} />
                    <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-[12px] font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-sans text-[13px] font-medium text-[#F0EDE6] truncate">{user.name}</p>
                    <p className="font-sans text-[11px] text-[#5A5750] truncate">{user.email}</p>
                  </div>
                </div>

                <DropdownMenuSeparator className="bg-white/[0.06] mx-1 mb-1" />

                {isAgentOrAdmin && (
                  <DropdownMenuItem asChild
                    className="cursor-pointer rounded-[4px] font-sans text-[13px] text-[#8A8680]
                               hover:bg-white/[0.05] hover:text-[#F0EDE6]
                               focus:bg-white/[0.05] focus:text-[#F0EDE6] focus:outline-none
                               flex items-center gap-2.5 px-3 py-2.5">
                    <Link href={role === "ADMIN" ? "/admin" : "/dashboard"} className="flex items-center gap-2.5 w-full no-underline">
                      <LayoutDashboard size={14} strokeWidth={1.5} />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuItem asChild
                  className="cursor-pointer rounded-[4px] font-sans text-[13px] text-[#8A8680]
                             hover:bg-white/[0.05] hover:text-[#F0EDE6]
                             focus:bg-white/[0.05] focus:text-[#F0EDE6] focus:outline-none
                             flex items-center gap-2.5 px-3 py-2.5">
                  <Link href="/saved" className="flex items-center gap-2.5 w-full no-underline">
                    <Bookmark size={14} strokeWidth={1.5} />
                    Saved Properties
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild
                  className="cursor-pointer rounded-[4px] font-sans text-[13px] text-[#8A8680]
                             hover:bg-white/[0.05] hover:text-[#F0EDE6]
                             focus:bg-white/[0.05] focus:text-[#F0EDE6] focus:outline-none
                             flex items-center gap-2.5 px-3 py-2.5">
                  <Link href="/account" className="flex items-center gap-2.5 w-full no-underline">
                    <User size={14} strokeWidth={1.5} />
                    Account
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-white/[0.06] mx-1 my-1" />

                <DropdownMenuItem onClick={handleLogout}
                  className="cursor-pointer rounded-[4px] font-sans text-[13px] text-red-400
                             hover:bg-red-400/[0.08] hover:text-red-300
                             focus:bg-red-400/[0.08] focus:text-red-300 focus:outline-none
                             flex items-center gap-2.5 px-3 py-2.5">
                  <LogOut size={14} strokeWidth={1.5} />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Hamburger - only show when not loading and user state is determined */}
          {!isPending && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu"
                  className="lg:hidden text-[#8A8680] border border-white/10 cursor-pointer hover:bg-white/5">
                  <Menu size={20} />
                </Button>
              </SheetTrigger>

              <AnimatePresence>
                {open && (
                  <SheetContent side="right"
                    className="border-l border-white/[0.07] bg-[rgba(15,15,15,0.98)]
                               backdrop-blur-xl w-[min(360px,90vw)] p-0 flex flex-col">
                    <motion.div
                      variants={mobileMenuVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="flex flex-col h-full"
                    >
                      {/* Logo in mobile menu - fitted */}
                      <div className="px-10 pt-10 pb-4">
                        <Link href="/" onClick={() => setOpen(false)} className="inline-block">
                          <motion.div
                            whileHover={{ scale: 1.05 }} 
                            whileTap={{ scale: 0.97 }}
                            className="relative h-[40px] w-auto aspect-[440/150]"
                          >
                            <Image
                              src='/logo.png'
                              alt='wazirent logo'
                              fill
                              sizes="160px"
                              className="object-contain object-left"
                            />
                          </motion.div>
                        </Link>
                      </div>

                      {/* Logged-in: user card */}
                      {user && (
                        <div className="flex items-center gap-3.5 px-10 pt-2 pb-6 border-b border-white/[0.06]">
                          <Avatar className="h-11 w-11 ring-1 ring-[#C9A84C]/40 shrink-0">
                            <AvatarImage src={user.image ?? ""} alt={user.name ?? ""} />
                            <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-[14px] font-medium">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-sans text-[15px] font-medium text-[#F0EDE6] truncate">{user.name}</p>
                            <p className="font-sans text-[12px] text-[#5A5750] truncate">{user.email}</p>
                            <span className="inline-block mt-1 font-sans text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 rounded-full border"
                              style={{
                                color:           role === "ADMIN" ? "#C9A84C" : "#8A8680",
                                borderColor:     role === "ADMIN" ? "rgba(201,168,76,0.3)" : "rgba(255,255,255,0.08)",
                                backgroundColor: role === "ADMIN" ? "rgba(201,168,76,0.08)" : "transparent",
                              }}>
                              {role === "ADMIN" ? "Admin" : role === "AGENT" ? "Agent" : "Member"}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Nav links */}
                      <ul className="flex flex-col m-0 p-0 list-none px-10 pt-6">
                        {NAV_LINKS.map(({ label, href }, i) => (
                          <motion.li key={label} custom={i} variants={mobileLinkVariants} initial="hidden" animate="visible"
                            className="border-b border-white/[0.06]">
                            <Link href={href} onClick={() => setOpen(false)}
                              className="block py-5 font-serif text-[38px] font-light tracking-[0.01em] no-underline
                                         transition-colors duration-300 hover:text-[#F0EDE6] cursor-pointer"
                              style={{ color: pathname === href ? "#C9A84C" : "#5A5750" }}
                            >
                              {label}
                            </Link>
                          </motion.li>
                        ))}
                      </ul>

                      {/* Logged-in: quick links */}
                      {user && (
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.38, duration: 0.4 }}
                          className="px-10 pt-6 flex flex-col"
                        >
                          {isAgentOrAdmin && (
                            <Link href={role === "ADMIN" ? "/admin" : "/dashboard"} onClick={() => setOpen(false)}
                              className="flex items-center gap-3 py-3.5 font-sans text-[14px] text-[#8A8680]
                                         no-underline hover:text-[#F0EDE6] transition-colors duration-200
                                         border-b border-white/[0.05] cursor-pointer">
                              <LayoutDashboard size={16} strokeWidth={1.5} />
                              Dashboard
                            </Link>
                          )}
                          <Link href="/saved" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 py-3.5 font-sans text-[14px] text-[#8A8680]
                                       no-underline hover:text-[#F0EDE6] transition-colors duration-200
                                       border-b border-white/[0.05] cursor-pointer">
                            <Bookmark size={16} strokeWidth={1.5} />
                            Saved Properties
                          </Link>
                          <Link href="/account" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 py-3.5 font-sans text-[14px] text-[#8A8680]
                                       no-underline hover:text-[#F0EDE6] transition-colors duration-200
                                       border-b border-white/[0.05] cursor-pointer">
                            <User size={16} strokeWidth={1.5} />
                            Account
                          </Link>
                          <button type="button"
                            onClick={() => { setOpen(false); handleLogout(); }}
                            className="flex items-center gap-3 py-3.5 font-sans text-[14px] text-red-400
                                       bg-transparent border-none cursor-pointer hover:text-red-300
                                       transition-colors duration-200 w-full text-left mt-1">
                            <LogOut size={16} strokeWidth={1.5} />
                            Sign Out
                          </button>
                        </motion.div>
                      )}

                      {/* Unauthenticated — bottom CTA */}
                      {!user && !isPending && (
                        <motion.div
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.45, duration: 0.4 }}
                          className="flex flex-col gap-3 px-10 pt-10 mt-auto pb-12"
                        >
                          <Button variant="outline" asChild
                            className="w-full h-12 font-sans text-[14px] font-normal tracking-[0.04em]
                                       text-[#8A8680] bg-transparent border border-white/[0.15] cursor-pointer">
                            <Link href="/sign-in">Sign In</Link>
                          </Button>
                          <Button asChild
                            className="w-full h-12 font-sans text-[14px] font-semibold tracking-[0.04em]
                                       bg-[#C9A84C] text-[#0F0F0F] hover:bg-[#E2C47A] cursor-pointer">
                            <Link href="/sign-up">Get Started</Link>
                          </Button>
                        </motion.div>
                      )}

                    </motion.div>
                  </SheetContent>
                )} 
              </AnimatePresence>
            </Sheet>
          )}
        </div>
      </div>
    </motion.header>
  );
}

