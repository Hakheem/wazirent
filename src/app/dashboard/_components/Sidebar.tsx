"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOut, useSession } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Building2,
  Plus,
  Users,
  BarChart2,
  CreditCard,
  Receipt,
  Settings,
  LogOut,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/listings", label: "My Listings", Icon: Building2 },
  { href: "/dashboard/listings/new", label: "Add Listing", Icon: Plus },
  { href: "/dashboard/leads", label: "Leads", Icon: Users },
  { href: "/dashboard/analytics", label: "Analytics", Icon: BarChart2 },
];

const ACCOUNT_NAV = [
  { href: "/dashboard/subscription", label: "Subscription", Icon: CreditCard },
  { href: "/dashboard/payments", label: "Payments", Icon: Receipt },
  { href: "/dashboard/settings", label: "Settings", Icon: Settings },
];

function NavItem({
  href,
  label,
  Icon,
  active,
}: {
  href: string;
  label: string;
  Icon: React.ElementType;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 no-underline transition-colors duration-150",
        active ? "bg-gold-soft/70 text-gold-ink" : "text-ink-muted hover:bg-paper hover:text-ink",
      )}
    >
      {active && (
        <motion.span
          layoutId="dashboard-active-pill"
          className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-gold-ink"
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
        />
      )}
      <Icon
        size={16}
        strokeWidth={active ? 2 : 1.6}
        className={cn(
          "shrink-0 transition-colors duration-150",
          active ? "text-gold-ink" : "text-ink-muted group-hover:text-ink",
        )}
      />
      <span
        className={cn(
          "font-sans text-[13px] transition-colors duration-150",
          active ? "font-semibold text-ink" : "font-normal",
        )}
      >
        {label}
      </span>
      {href === "/dashboard/listings/new" && !active && (
        <span className="ml-auto rounded bg-gold-soft px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.06em] text-gold-ink">
          New
        </span>
      )}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;
  const role = (user as { role?: string } | undefined)?.role ?? "USER";
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "A";

  async function handleLogout() {
    setIsLoggingOut(true);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.refresh();
          setShowLogoutDialog(false);
          setIsLoggingOut(false);
        },
        onError: () => {
          setIsLoggingOut(false);
        },
      },
    });
  }

  function isActive(href: string) {
    return href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href);
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col overflow-hidden border-r border-line bg-surface lg:flex">
        {/* Logo */}
        <div className="flex h-[64px] shrink-0 items-center border-b border-line pr-4">
          <Link href="/" className="flex cursor-pointer items-center gap-2.5 no-underline">
            <Image
              src="/wazi_darklogo.jpeg"
              alt="WaziRent logo"
              width={100}
              height={28}
              priority
              className="h-7 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pt-5">
          <p className="mb-2 px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted/70">
            Workspace
          </p>
          {NAV.map((item) => (
            <NavItem key={item.href} {...item} active={isActive(item.href)} />
          ))}

          <div className="my-4 border-t border-line" />

          <p className="mb-2 mt-4 px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted/70">
            Account
          </p>
          {ACCOUNT_NAV.map((item) => (
            <NavItem key={item.href} {...item} active={isActive(item.href)} />
          ))}
        </nav>

        {/* User Card */}
        <div className="shrink-0 border-t border-line px-3 pb-4 pt-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-paper">
            <Avatar className="h-8 w-8 shrink-0 ring-1 ring-gold-line">
              <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? "User avatar"} />
              <AvatarFallback className="bg-gold-soft text-[11px] font-semibold text-gold-ink">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-sans text-[12px] font-medium leading-tight text-ink">
                {user?.name ?? "Agent"}
              </p>
              <p
                className={cn(
                  "mt-0.5 truncate font-sans text-[10px] leading-tight",
                  role === "ADMIN" ? "font-medium text-gold-ink" : "text-ink-muted",
                )}
              >
                {role === "ADMIN" ? "Admin" : role === "AGENT" ? "Agent" : "Member"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLogoutDialog(true)}
              className="group shrink-0 cursor-pointer rounded border-none bg-transparent p-1.5 text-ink-muted transition-colors duration-150 hover:bg-red-600/10 hover:text-red-700"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </aside>

      {/* Logout Confirmation */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="border-line bg-paper text-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
              Confirm Logout
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ink-muted">
              Are you sure you want to sign out? You&apos;ll need to sign in again to access your
              account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-line bg-surface text-ink hover:bg-paper"
              disabled={isLoggingOut}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="border border-red-600/25 bg-red-600/10 text-red-700 hover:bg-red-600/20"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? "Signing out..." : "Yes, sign out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

