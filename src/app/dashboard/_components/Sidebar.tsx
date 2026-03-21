"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOut, useSession } from "@/lib/auth-client";
import {
  LayoutDashboard, Building2, Plus, Users,
  BarChart2, CreditCard, Settings, LogOut, Home,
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

const NAV = [
  { href: "/dashboard",              label: "Overview",     Icon: LayoutDashboard },
  { href: "/dashboard/listings",     label: "My Listings",  Icon: Building2       },
  { href: "/dashboard/listings/new", label: "Add Listing",  Icon: Plus            },
  { href: "/dashboard/leads",        label: "Leads",        Icon: Users           },
  { href: "/dashboard/analytics",    label: "Analytics",    Icon: BarChart2       },
];

const ACCOUNT_NAV = [
  { href: "/dashboard/subscription", label: "Subscription", Icon: CreditCard  },
  { href: "/dashboard/settings",     label: "Settings",     Icon: Settings    },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { data } = useSession();
  const user     = data?.user;
  const role     = (user as { role?: string })?.role ?? "USER";
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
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
        }
      } 
    });
  }

  function isActive(href: string) {
    return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
  }

  function NavItem({ href, label, Icon }: { href: string; label: string; Icon: React.ElementType }) {
    const active = isActive(href);
    return (
      <Link href={href}
        className="relative flex items-center gap-3 px-3 py-2.5 rounded-[5px] no-underline
                   transition-all duration-150 cursor-pointer group"
        style={{
          backgroundColor: active ? "rgba(201,168,76,0.08)" : "transparent",
        }}>
        {active && (
          <motion.span layoutId="active-pill"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r-full bg-[#C9A84C]"
            transition={{ type: "spring", stiffness: 400, damping: 35 }} />
        )}
        <Icon size={15} strokeWidth={active ? 2 : 1.5} className="shrink-0 transition-colors duration-150"
          style={{ color: active ? "#C9A84C" : "#8A8680" }} />
        <span className="font-sans text-[13px] transition-colors duration-150 group-hover:text-[#F0EDE6]"
          style={{ fontWeight: active ? 500 : 400, color: active ? "#C9A84C" : "#8A8680" }}>
          {label}
        </span>
        {href === "/dashboard/listings/new" && !active && (
          <span className="ml-auto font-sans text-[10px] tracking-[0.06em] uppercase px-1.5 py-0.5 rounded-[3px]"
            style={{ backgroundColor: "rgba(201,168,76,0.1)", color: "rgba(201,168,76,0.6)" }}>
            New
          </span>
        )}
      </Link>
    );
  }

  return (
    <>
      <aside className="hidden lg:flex flex-col w-[240px] shrink-0 h-screen sticky top-0
                        bg-[#0C0C0C] border-r border-white/[0.06] overflow-hidden">

        {/* Logo - Fixed */}
        <div className="flex items-center gap-2.5 px-6 h-[64px] border-b border-white/[0.06] shrink-0">
          <Link href="/" className="flex items-center gap-2.5 no-underline cursor-pointer">
            <div className="w-7 h-7 bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F] shrink-0">
              <Home size={13} strokeWidth={2} />
            </div>
            <span className="font-serif text-[18px] font-medium text-[#F0EDE6] tracking-[0.02em]">
              Wazi<span className="text-[#C9A84C]">Rent</span>
            </span>
          </Link>
        </div>

        {/* Nav - Scrollable */}
        <nav className="flex flex-col gap-0.5 px-3 pt-4 flex-1 overflow-y-auto">
          <p className="font-sans text-[10px] tracking-[0.1em] uppercase px-3 mb-2" style={{ color: "#3A3A3A" }}>
            Workspace
          </p>
          {NAV.map((item) => <NavItem key={item.href} {...item} />)}

          <div className="my-3 border-t border-white/[0.05]" />

          <p className="font-sans text-[10px] tracking-[0.1em] uppercase px-3 mb-2" style={{ color: "#3A3A3A" }}>
            Account
          </p>
          {ACCOUNT_NAV.map((item) => <NavItem key={item.href} {...item} />)}
        </nav>

        {/* User card - Fixed with Danger Style */}
        <div className="px-3 pb-4 pt-3 border-t border-white/[0.06] shrink-0">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-[5px] hover:bg-white/[0.03] transition-colors duration-150">
            <Avatar className="h-8 w-8 ring-1 ring-[#C9A84C]/30 shrink-0">
              <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
              <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-[11px] font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-sans text-[12px] font-medium truncate leading-tight" style={{ color: "#F0EDE6" }}>
                {user?.name ?? "Agent"}
              </p>
              <p className="font-sans text-[10px] truncate leading-tight mt-0.5"
                style={{ color: role === "ADMIN" ? "rgba(201,168,76,0.6)" : "#3A3A3A" }}>
                {role === "ADMIN" ? "Admin" : role === "AGENT" ? "Agent" : "Member"}
              </p>
            </div>
            <button 
              onClick={() => setShowLogoutDialog(true)}
              className="hover:text-red-400 transition-colors duration-150 cursor-pointer
                         bg-transparent border-none p-1 rounded shrink-0 group"
              style={{ color: "#3A3A3A" }}
              title="Sign out">
              <LogOut size={14} strokeWidth={1.5} className="group-hover:text-red-400 transition-colors" />
            </button> 
          </div>
        </div>
      </aside>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent style={{ backgroundColor: "#0F0F0F", borderColor: "rgba(255,255,255,0.06)", color: "#F0EDE6" }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F0EDE6]">Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A8680]">
              Are you sure you want to sign out? You'll need to sign in again to access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="bg-transparent border border-white/10 text-[#8A8680] hover:bg-white/5 hover:text-[#F0EDE6]"
              disabled={isLoggingOut}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLogout}
              className="bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300"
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

