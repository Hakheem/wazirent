import Link from "next/link";
import prisma from "@/lib/prisma";
import { format, formatDistanceToNow, subDays } from "date-fns";
import {
  ListChecks,
  Users,
  Clock,
  TrendingUp,
  Star,
  Receipt,
  ArrowUpRight,
} from "lucide-react";
import {
  ListingsTrendChart,
  RevenueTrendChart,
  StatusDonutChart,
  TopAgentsTable,
} from "./_components/DashboardCharts";
import type {
  DailyPoint,
  RevenuePoint,
  StatusSlice,
  TopAgent,
} from "./_components/DashboardCharts";

export const metadata = { title: "Admin Overview" };
export const dynamic = "force-dynamic";

function buildDailyCounts(items: { createdAt: Date }[], days = 30): DailyPoint[] {
  const map: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    map[format(subDays(new Date(), i), "MMM d")] = 0;
  }
  for (const item of items) {
    const key = format(new Date(item.createdAt), "MMM d");
    if (key in map) map[key] = (map[key] ?? 0) + 1;
  }
  return Object.entries(map).map(([date, count]) => ({ date, count }));
}

function buildDailyRevenue(
  payments: { createdAt: Date; amount: { toString(): string } | number | null }[],
  days = 30
): RevenuePoint[] {
  const map: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    map[format(subDays(new Date(), i), "MMM d")] = 0;
  }
  for (const p of payments) {
    const key = format(new Date(p.createdAt), "MMM d");
    if (key in map) map[key] = (map[key] ?? 0) + Number(p.amount ?? 0);
  }
  return Object.entries(map).map(([date, amount]) => ({ date, amount }));
}

export default async function AdminPage() {
  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  const [
    pendingListings,
    featuredListings,
    totalAgents,
    totalListings,
    recentPending,
    recentPaymentsFeed,
    recentListings,
    recentPayments,
    byStatus,
    topAgentsRaw,
    revenueTotal,
  ] = await Promise.all([
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.listing.count({ where: { featuredUntil: { gt: now } } }),
    prisma.user.count({ where: { role: "AGENT" } }),
    prisma.listing.count(),
    prisma.listing.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { agent: { select: { name: true, email: true } } },
    }),
    prisma.payment.findMany({
      where: { status: "success" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        type: true,
        plan: true,
        amount: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.listing.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.payment.findMany({
      where: { createdAt: { gte: thirtyDaysAgo }, status: "success" },
      select: { createdAt: true, amount: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.listing.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.user.findMany({
      where: { role: "AGENT" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        _count: { select: { listings: true, leads: true } },
      },
      orderBy: { listings: { _count: "desc" } },
      take: 5,
    }),
    prisma.payment.aggregate({
      where: { status: "success" },
      _sum: { amount: true },
    }),
  ]);

  const listingTrend = buildDailyCounts(recentListings);
  const revenueTrend = buildDailyRevenue(recentPayments);
  const statusSlices: StatusSlice[] = byStatus.map((b) => ({
    name: b.status,
    value: b._count._all,
  }));
  const topAgents: TopAgent[] = topAgentsRaw.map((a) => ({
    id: a.id,
    name: a.name ?? "—",
    email: a.email,
    image: a.image ?? null,
    listings: a._count.listings,
    leads: a._count.leads,
  }));

  const totalRevenue = Number(revenueTotal._sum.amount ?? 0);

  const stats = [
    {
      label: "Pending Approval",
      value: pendingListings,
      icon: Clock,
      accent: "#C9A84C",
      href: "/admin/listings?status=PENDING",
    },
    {
      label: "Total Listings",
      value: totalListings,
      icon: ListChecks,
      accent: "#60A5FA",
      href: "/admin/listings",
    },
    {
      label: "Active Featured",
      value: featuredListings,
      icon: Star,
      accent: "#F59E0B",
      href: "/admin/featured",
    },
    {
      label: "Total Agents",
      value: totalAgents,
      icon: Users,
      accent: "#34D399",
      href: "/admin/agents",
    },
    {
      label: "Lifetime Revenue",
      value: `KES ${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      accent: "#A78BFA",
      href: "/admin/payments",
    },
  ];

  return (
    <div className=" md:w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl" style={{ color: "#F0EDE6" }}>
            Overview
          </h1>
          <p className="mt-1 text-sm" style={{ color: "#8A8680" }}>
            Platform health at a glance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/listings?status=PENDING"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:bg-[#C9A84C]/10"
            style={{ borderColor: "rgba(201,168,76,0.3)", color: "#C9A84C" }}
          >
            Review Queue ({pendingListings})
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, accent, href }) => (
          <Link
            key={label}
            href={href}
            className="block rounded-xl border p-4 transition-colors hover:bg-white/[0.02]"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span
                className="text-[10px] uppercase tracking-widest"
                style={{ color: "#5A5750" }}
              >
                {label}
              </span>
              <Icon size={14} style={{ color: accent }} />
            </div>
            <span className="text-xl font-bold" style={{ color: "#F0EDE6" }}>
              {value}
            </span>
          </Link>
        ))}
      </div>

      {/* Crucial: Awaiting Approval moved right up */}
      <div
        className="overflow-hidden rounded-xl border"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-medium" style={{ color: "#F0EDE6" }}>
              Awaiting Approval
            </h2>
            {pendingListings > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{
                  background: "rgba(201,168,76,0.14)",
                  color: "#C9A84C",
                }}
              >
                {pendingListings}
              </span>
            )}
          </div>
          <Link
            href="/admin/listings?status=PENDING"
            className="text-xs"
            style={{ color: "#C9A84C" }}
          >
            View all →
          </Link>
        </div>

        {recentPending.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm" style={{ color: "#5A5750" }}>
            No pending listings — all clear ✓
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {recentPending.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-4 px-6 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" style={{ color: "#F0EDE6" }}>
                    {l.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs" style={{ color: "#5A5750" }}>
                    {l.city}, {l.county} · by {l.agent.name ?? l.agent.email} ·{" "}
                    {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                  </p>
                </div>
                <Link
                  href={`/admin/listings/${l.id}`}
                  className="shrink-0 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:bg-[#C9A84C]/10"
                  style={{ borderColor: "rgba(201,168,76,0.3)", color: "#C9A84C" }}
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ListingsTrendChart data={listingTrend} />
        </div>
        <StatusDonutChart data={statusSlices} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueTrendChart data={revenueTrend} />
        </div>
        <TopAgentsTable agents={topAgents} />
      </div>

      {/* Recent successful payments */}
      <div
        className="overflow-hidden rounded-xl border"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-2">
            <Receipt size={14} style={{ color: "#A78BFA" }} />
            <h2 className="text-sm font-medium" style={{ color: "#F0EDE6" }}>
              Recent Payments
            </h2>
          </div>
          <Link href="/admin/payments" className="text-xs" style={{ color: "#C9A84C" }}>
            View all →
          </Link>
        </div>

        {recentPaymentsFeed.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm" style={{ color: "#5A5750" }}>
            No successful payments yet.
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {recentPaymentsFeed.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 px-6 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" style={{ color: "#F0EDE6" }}>
                    {p.user?.name ?? p.user?.email ?? "Agent"}
                  </p>
                  <p className="mt-0.5 text-xs" style={{ color: "#5A5750" }}>
                    {p.type === "subscription" ? `${p.plan ?? "Plan"} Subscription` : "Featured Listing"} ·{" "}
                    {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold" style={{ color: "#34D399" }}>
                  KES {Number(p.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
