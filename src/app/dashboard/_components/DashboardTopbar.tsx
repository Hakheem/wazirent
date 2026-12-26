"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import {
  Menu,
  Home,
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
import { cn } from "@/lib/utils";

const ALL_NAV = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/listings", label: "My Listings", Icon: Building2 },
  { href: "/dashboard/listings/new", label: "Add Listing", Icon: Plus },
  { href: "/dashboard/leads", label: "Leads", Icon: Users },
  { href: "/dashboard/analytics", label: "Analytics", Icon: BarChart2 },
  { href: "/dashboard/subscription", label: "Subscription", Icon: CreditCard },
  { href: "/dashboard/payments", label: "Payments", Icon: Receipt },
  { href: "/dashboard/settings", label: "Settings", Icon: Settings },
];

export default function DashboardTopbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data } = useSession();
  const user = data?.user;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "A";

  async function handleLogout() {
    await signOut({ fetchOptions: { onSuccess: () => router.refresh() } });
  }

  return (
    <header className="sticky top-0 z-50 flex h-[56px] items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
      <Link href="/" className="flex cursor-pointer items-center gap-2 no-underline">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gold text-ink">
          <Home size={11} strokeWidth={2} />
        </div>
        <span className="font-serif text-[16px] font-medium tracking-[0.02em] text-ink">
          Wazi<span className="text-gold-ink">Rent</span>
        </span>
      </Link>

      <div className="flex items-center gap-2">
        <Avatar className="h-7 w-7 ring-1 ring-gold-line">
          <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
          <AvatarFallback className="bg-gold-soft text-[10px] font-semibold text-gold-ink">
            {initials}
          </AvatarFallback>
        </Avatar>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 cursor-pointer border border-line text-ink-muted hover:bg-paper hover:text-ink"
            >
              <Menu size={16} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[260px] border-l border-line bg-surface p-0">
            <div className="flex h-full flex-col">
              <div className="border-b border-line px-4 pb-4 pt-6">
                <p className="truncate font-sans text-[13px] font-medium text-ink">{user?.name}</p>
                <p className="truncate font-sans text-[11px] text-ink-muted">{user?.email}</p>
              </div>
              <nav className="flex flex-1 flex-col gap-0.5 px-3 pt-4">
                {ALL_NAV.map(({ href, label, Icon }) => {
                  const active =
                    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 no-underline transition-colors duration-150",
                        active
                          ? "bg-gold-soft/70 font-semibold text-ink"
                          : "text-ink-muted hover:bg-paper hover:text-ink",
                      )}
                    >
                      <Icon
                        size={15}
                        strokeWidth={active ? 2 : 1.6}
                        className={active ? "text-gold-ink" : "text-ink-muted"}
                      />
                      <span className="font-sans text-[13px]">{label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t border-line px-3 pb-6 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-left text-red-700 transition-colors duration-150 hover:bg-red-600/10"
                >
                  <LogOut size={15} strokeWidth={1.6} />
                  <span className="font-sans text-[13px] font-medium">Sign out</span>
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}


