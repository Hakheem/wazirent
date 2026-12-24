"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Menu, X, User, LogOut, LayoutDashboard, Bookmark } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import Image from "next/image";

const NAV_LINKS = [
  { label: "Properties",        href: "/properties"     },
  { label: "About us",        href: "/about"     },
  // { label: "Agents",        href: "/agents"     },
  { label: "Contacts",        href: "/contact"     },
  // { label: "Buy",        href: "/properties?type=FOR_SALE"     },
  // { label: "Rent",       href: "/properties?type=FOR_RENT"     },
  // { label: "Lease",      href: "/properties?type=LEASE"        },
  // { label: "Land",       href: "/properties?type=LAND_FOR_SALE" },
];

// active check: match just the type param, not the full href
function isNavActive(pathname: string, href: string, currentSearch: string) {
  if (!href.includes("?")) return pathname === href;
  const [path, qs]  = href.split("?");
  if (pathname !== path) return false;
  const hrefParams    = new URLSearchParams(qs);
  const currentParams = new URLSearchParams(currentSearch);
  for (const [k, v] of hrefParams.entries()) {
    if (currentParams.get(k) !== v) return false;
  }
  return true;
}

// Scroll position is external state, so we subscribe to it instead of copying it in an effect.
function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

type LinksProps = { mobile?: boolean; search: string; onNavigate?: () => void };

function LinkList({ mobile, search, onNavigate }: LinksProps) {
  const pathname = usePathname();

  return (
    <>
      {NAV_LINKS.map(({ label, href }) => {
        const active = isNavActive(pathname, href, search);
        return (
          <Link
            key={label}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={
              mobile
                ? `block rounded-lg px-4 py-3 font-sans text-[15px] font-medium no-underline transition-colors ${active ? "bg-sunken text-ink" : "text-ink-soft hover:bg-sunken hover:text-ink"}`
                : `rounded-lg px-4 py-2 font-sans text-[15px] font-medium no-underline transition-colors ${active ? "bg-sunken text-ink" : "text-ink-soft hover:bg-sunken hover:text-ink"}`
            }
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}

function LinksWithSearch(props: Omit<LinksProps, "search">) {
  const search = useSearchParams().toString();
  return <LinkList {...props} search={search} />;
}

// useSearchParams needs a Suspense boundary, or static pages fail to build.
function NavLinks(props: Omit<LinksProps, "search">) {
  return (
    <Suspense fallback={<LinkList {...props} search="" />}>
      <LinksWithSearch {...props} />
    </Suspense>
  );
}

const MENU_ITEM =
  "cursor-pointer rounded-lg px-3 py-2.5 font-sans text-[13px] text-ink-soft focus:bg-sunken focus:text-ink";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 20, () => false);
  const pastHero = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > window.innerHeight,
    () => false,
  );
  // The menu is open only on the page where it was opened, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  const reduceMotion = useReducedMotion();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const { data, isPending } = useSession();
  const user = data?.user;
  const role = (user as { role?: string })?.role ?? "USER";
  const isAgentOrAdmin = role === "AGENT" || role === "ADMIN";
  const dashboardHref = role === "ADMIN" ? "/admin" : "/dashboard";

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            setLogoutOpen(false);
            router.refresh();
          },
        },
      });
    } finally {
      setSigningOut(false);
    }
  };

  // On the home page, at the top, the bar sits inside the hero photo.
  const inHero = (pathname === "/" || pathname === "/about") && !scrolled;

  const accountLinks = [
    ...(isAgentOrAdmin ? [{ href: dashboardHref, label: "Dashboard", Icon: LayoutDashboard }] : []),
    { href: "/saved", label: "Saved Properties", Icon: Bookmark },
    { href: "/account", label: "Account", Icon: User },
  ];

  return (
    <>
      {/* Tap outside to close */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden="true"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] bg-ink/40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={`fixed z-[1000] transition-[top,left,right] duration-300 ${
          inHero
            ? "left-6 right-6 top-6 sm:left-8 sm:right-8 sm:top-8 lg:left-11 lg:right-11 lg:top-11"
            : "left-2 right-2 top-2 sm:left-4 sm:right-4"
        }`}
      >
        <div
          className={`mx-auto overflow-hidden rounded-xl bg-surface transition-[max-width] duration-300 ${
            pastHero ? "max-w-screen-xl" : "max-w-[1760px]"
          } ${inHero ? "shadow-pop" : "border border-line shadow-lift"}`}
        >
          <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 pl-5 pr-3">
            <Link href="/" aria-label="WaziRent home" className="flex items-center justify-self-start">
              <span className="relative block aspect-[440/150] h-12">
                <Image src="/wazi_darklogo.jpeg" alt="WaziRent" fill priority sizes="100px" className="object-contain object-left" />
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center justify-center gap-1 lg:flex">
              <NavLinks />
            </nav>

            <div className="col-start-3 flex items-center gap-2 justify-self-end">
              {isPending && <Skeleton className="h-10 w-10 rounded-lg bg-sunken lg:w-52" />}

              {!isPending && !user && (
                <div className="hidden items-center gap-2 lg:flex">
                  <Button variant="ghost" asChild className="h-10 rounded-xl px-4 font-sans text-sm font-medium text-ink hover:bg-sunken hover:text-ink">
                    <Link href="/sign-in">Sign In</Link>
                  </Button>
                  <Button
                    asChild
                    className={`h-10 rounded-lg px-5 font-sans text-sm font-semibold text-white transition-colors ${
                      pastHero ? "bg-gold text-gray-950 hover:bg-gold-hover" : "bg-brand hover:bg-brand-hover"
                    }`}
                  >
                    <Link href="/sign-up">Start free trial</Link>
                  </Button>
                </div>
              )}

              {!isPending && user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className="hidden cursor-pointer items-center gap-2.5 rounded-lg border border-line py-1.5 pl-1.5 pr-4 transition-colors hover:bg-sunken lg:flex">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={user.image ?? ""} alt="" />
                        <AvatarFallback className="bg-gold-soft text-[11px] font-semibold text-gold-ink">{initials}</AvatarFallback>
                      </Avatar>
                      <span className="font-sans text-sm font-medium text-ink">{user.name?.split(" ")[0] ?? "Account"}</span>
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" sideOffset={14} className="z-[1001] w-56 rounded-xl border border-line bg-surface p-1 shadow-pop">
                    <div className="px-3 py-2.5">
                      <p className="truncate font-sans text-[13px] font-semibold text-ink">{user.name}</p>
                      <p className="truncate font-sans text-xs text-ink-muted">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-line" />
                    {accountLinks.map(({ href, label, Icon }) => (
                      <DropdownMenuItem key={href} asChild className={MENU_ITEM}>
                        <Link href={href} className="flex items-center gap-2.5 no-underline">
                          <Icon size={14} />
                          {label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator className="bg-line" />
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setLogoutOpen(true);
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 font-sans text-[13px] text-danger focus:bg-danger-soft focus:text-danger"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {!isPending && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setOpenOn(open ? null : pathname)}
                  aria-expanded={open}
                  aria-controls="mobile-menu"
                  aria-label={open ? "Close menu" : "Open menu"}
                  className="h-10 w-10 cursor-pointer rounded-xl border border-line text-ink hover:bg-sunken lg:hidden"
                >
                  {open ? <X size={20} /> : <Menu size={20} />}
                </Button>
              )}
            </div>
          </div>

          {/* Mobile menu: unfolds from inside the bar */}
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id="mobile-menu"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden lg:hidden"
              >
                <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain border-t border-line">
                  <nav aria-label="Mobile navigation" className="flex flex-col gap-1 p-2">
                    <NavLinks mobile onNavigate={close} />
                  </nav>

                  {user ? (
                    <div className="border-t border-line p-2">
                      <div className="flex items-center gap-3 px-3 py-2">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.image ?? ""} alt="" />
                          <AvatarFallback className="bg-gold-soft text-sm font-semibold text-gold-ink">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-sans text-sm font-semibold text-ink">{user.name}</p>
                          <p className="truncate font-sans text-xs text-ink-muted">
                            {role === "ADMIN" ? "Admin" : role === "AGENT" ? "Agent" : "Member"}, {user.email}
                          </p>
                        </div>
                      </div>
                      {accountLinks.map(({ href, label, Icon }) => (
                        <Link key={href} href={href} onClick={close} className="flex items-center gap-3 rounded-lg px-4 py-3 font-sans text-sm text-ink-soft no-underline hover:bg-sunken hover:text-ink">
                          <Icon size={16} />
                          {label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setLogoutOpen(true);
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left font-sans text-sm text-danger hover:bg-danger-soft"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 border-t border-line p-3">
                      <Button variant="outline" asChild className="h-11 rounded-lg border-line bg-surface font-sans text-sm font-medium text-ink hover:bg-sunken">
                        <Link href="/sign-in" onClick={close}>Sign In</Link>
                      </Button>
                      <Button
                        asChild
                        className={`h-11 rounded-lg font-sans text-sm font-semibold text-white transition-colors ${
                          pastHero ? "bg-gold hover:bg-gold-hover" : "bg-brand hover:bg-brand-hover"
                        }`}
                      >
                        <Link href="/sign-up" onClick={close}>Start free trial</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent className="z-[1002] border-line bg-paper text-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
              Sign out of WaziRent?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-ink-muted">
              You will need to sign back in to view your saved properties, enquiries, or dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={signingOut} className="border-line bg-surface text-ink hover:bg-paper">
              Stay signed in
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleLogout();
              }}
              disabled={signingOut}
              className="bg-danger text-white hover:bg-danger/90"
            >
              {signingOut ? "Signing out…" : "Sign Out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
