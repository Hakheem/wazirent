"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import {
  Menu, Home, LayoutDashboard, Building2,
  Plus, Users, BarChart2, CreditCard, Settings, LogOut,
} from "lucide-react";

const ALL_NAV = [
  { href: "/dashboard",              label: "Overview",     Icon: LayoutDashboard },
  { href: "/dashboard/listings",     label: "My Listings",  Icon: Building2       },
  { href: "/dashboard/listings/new", label: "Add Listing",  Icon: Plus            },
  { href: "/dashboard/leads",        label: "Leads",        Icon: Users           },
  { href: "/dashboard/analytics",    label: "Analytics",    Icon: BarChart2       },
  { href: "/dashboard/subscription", label: "Subscription", Icon: CreditCard      },
  { href: "/dashboard/settings",     label: "Settings",     Icon: Settings        },
];

export default function DashboardTopbar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [open, setOpen] = useState(false);
  const { data } = useSession();
  const user = data?.user;

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "A";

  async function handleLogout() {
    await signOut({ fetchOptions: { onSuccess: () => router.refresh() } });
  }

  return (
    <header className="lg:hidden flex items-center justify-between px-4 h-[56px] bg-[#0C0C0C]
                        border-b border-white/[0.06] sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2 no-underline cursor-pointer">
        <div className="w-6 h-6 bg-[#C9A84C] rounded-[2px] flex items-center justify-center text-[#0F0F0F]">
          <Home size={11} strokeWidth={2} />
        </div>
        <span className="font-serif text-[16px] font-medium text-[#F0EDE6] tracking-[0.02em]">
          Wazi<span className="text-[#C9A84C]">Rent</span>
        </span>
      </Link>

      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7 ring-1 ring-[#C9A84C]/30">
          <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
          <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-[10px] font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon"
              className="text-[#8A8680] border border-white/10 cursor-pointer hover:bg-white/5 h-8 w-8">
              <Menu size={16} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[260px] bg-[#0C0C0C] border-l border-white/[0.06] p-0">
            <div className="flex flex-col h-full">
              <div className="px-4 pt-6 pb-4 border-b border-white/[0.06]">
                <p className="font-sans text-[13px] font-medium text-[#F0EDE6] truncate">{user?.name}</p>
                <p className="font-sans text-[11px] text-[#3A3A3A] truncate">{user?.email}</p>
              </div>
              <nav className="flex flex-col gap-0.5 px-3 pt-4 flex-1">
                {ALL_NAV.map(({ href, label, Icon }) => {
                  const active = href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(href);
                  return (
                    <Link key={href} href={href} onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 rounded-[5px] no-underline transition-colors duration-150 cursor-pointer"
                      style={{
                        backgroundColor: active ? "rgba(201,168,76,0.08)" : "transparent",
                      }}>
                      <Icon size={15} strokeWidth={active ? 2 : 1.5}
                        style={{ color: active ? "#C9A84C" : "#5A5750" }} />
                      <span className="font-sans text-[13px]"
                        style={{ fontWeight: active ? 500 : 400, color: active ? "#C9A84C" : "#5A5750" }}>
                        {label}
                      </span>
                    </Link>
                  );
                })}
              </nav>
              <div className="px-3 pb-6 pt-3 border-t border-white/[0.05]">
                <button onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-3 rounded-[5px] w-full text-left
                             bg-transparent border-none cursor-pointer text-red-400
                             hover:bg-red-400/[0.06] transition-colors duration-150">
                  <LogOut size={15} strokeWidth={1.5} />
                  <span className="font-sans text-[13px]">Sign out</span>
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

