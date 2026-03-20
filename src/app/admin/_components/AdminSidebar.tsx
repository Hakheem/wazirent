"use client";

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
    const router   = useRouter();
    const { data } = useSession();

  async function handleLogout() {
    await signOut({ fetchOptions: { onSuccess: () => router.refresh() } });
  }

  return (
    <aside className="w-60 shrink-0 border-r flex flex-col" style={{ borderColor: "rgba(255,255,255,0.06)", backgroundColor: "#0F0F0F" }}>
      {/* Logo */}
      <div className="h-16 flex items-center gap-2.5 px-6 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <ShieldCheck size={18} style={{ color: "#C9A84C" }} />
        <span className="font-serif text-base" style={{ color: "#F0EDE6" }}>Admin</span>
        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}>
          STAFF
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5">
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

      {/* Footer */}
      <button onClick={handleLogout}
            className="hover:text-red-400 transition-colors duration-150 cursor-pointer
                       bg-transparent border-none p-1 rounded shrink-0"
            style={{ color: "#3A3A3A" }}
            title="Sign out">
            <LogOut size={14} strokeWidth={1.5} />
          </button>
    </aside>
  );
}

