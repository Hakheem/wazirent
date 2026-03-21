"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  Users,
  CreditCard,
  Star,
  Settings,
  ShieldCheck, 
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";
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
  { label: "Overview",  href: "/admin",              icon: LayoutDashboard },
  { label: "Listings",  href: "/admin/listings",     icon: ListChecks      },
  { label: "Agents",    href: "/admin/agents",        icon: Users           },
  { label: "Payments",  href: "/admin/payments",      icon: CreditCard      },
  { label: "Featured",  href: "/admin/featured",      icon: Star            },
  { label: "Settings",  href: "/admin/settings",      icon: Settings        },
];

export function AdminSidebar() {
  const path = usePathname();
  const router = useRouter();
  const { data } = useSession();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  return (
    <>
      <aside className="w-60 shrink-0 h-screen sticky top-0 border-r flex flex-col overflow-hidden" 
        style={{ borderColor: "rgba(255,255,255,0.06)", backgroundColor: "#0F0F0F" }}>
        
        {/* Logo - Fixed */}
        <div className="h-16 flex items-center gap-2.5 px-6 border-b shrink-0" 
          style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <ShieldCheck size={18} style={{ color: "#C9A84C" }} />
          <span className="font-serif text-base" style={{ color: "#F0EDE6" }}>Admin</span>
          <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded font-mono" 
            style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}>
            STAFF
          </span>
        </div>

        {/* Nav - Scrollable */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  active
                    ? "text-[#C9A84C] bg-[#C9A84C]/10"
                    : "text-[#8A8680] hover:text-[#F0EDE6] hover:bg-white/5"
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer - Fixed with Danger Style */}
        <div className="px-3 py-4 border-t shrink-0" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <button 
            onClick={() => setShowLogoutDialog(true)}
            className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg 
                       transition-all duration-150 cursor-pointer group"
            style={{ color: "#8A8680" }}
          >
            <div className="flex items-center gap-3">
              <LogOut size={16} strokeWidth={1.5} className="group-hover:text-red-400 transition-colors" />
              <span className="text-sm group-hover:text-red-400 transition-colors">Logout</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
              Confirm
            </span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent style={{ backgroundColor: "#0F0F0F", borderColor: "rgba(255,255,255,0.06)", color: "#F0EDE6" }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F0EDE6]">Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8A8680]">
              Are you sure you want to sign out? You'll need to sign in again to access the admin panel.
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

