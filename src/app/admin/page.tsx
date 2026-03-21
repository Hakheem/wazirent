import prisma from "@/lib/prisma";
import { format, subDays } from "date-fns";
import { ListChecks, Users, CreditCard, Clock, TrendingUp } from "lucide-react";
import {
  ListingsTrendChart,
  RevenueTrendChart,
  StatusDonutChart,
  TopAgentsTable,
} from "./_components/DashboardCharts";
import type { DailyPoint, RevenuePoint, StatusSlice, TopAgent } from "./_components/DashboardCharts";

export const metadata = { title: "Admin Overview" };

// Build a full 30-day series with zeroes for missing days
function buildDailyCounts(
  items: { createdAt: Date }[],
  days = 30
): DailyPoint[] {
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
  payments: { createdAt: Date; amount: any }[],
  days = 30
): RevenuePoint[] {
  const map: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    map[format(subDays(new Date(), i), "MMM d")] = 0;
  }
  for (const p of payments) {
    const key = format(new Date(p.createdAt), "MMM d");
    if (key in map) map[key] = (map[key] ?? 0) + Number(p.amount);
  }
  return Object.entries(map).map(([date, amount]) => ({ date, amount }));
}

export default async function AdminPage() {
  const thirtyDaysAgo = subDays(new Date(), 30);

  const [
    pendingListings,
    totalAgents,
    totalListings,
    totalPayments,
    recentPending,
    recentListings,
    recentPayments,
    byStatus,
    topAgentsRaw,
    revenueTotal,
  ] = await Promise.all([
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "AGENT" } }),
    prisma.listing.count(),
    prisma.payment.count({ where: { status: "success" } }),
    prisma.listing.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { agent: { select: { name: true, email: true } } },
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

  // Derive chart data
  const listingTrend   = buildDailyCounts(recentListings);
  const revenueTrend   = buildDailyRevenue(recentPayments);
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
    { label: "Pending Approval", value: pendingListings, icon: Clock,       accent: "#C9A84C", href: "/admin/listings?status=PENDING" },
    { label: "Total Listings",   value: totalListings,   icon: ListChecks,   accent: "#60A5FA", href: "/admin/listings" },
    { label: "Total Agents",     value: totalAgents,     icon: Users,        accent: "#34D399", href: "/admin/agents" },
    { label: "Lifetime Revenue", value: `KES ${totalRevenue.toLocaleString()}`, icon: TrendingUp, accent: "#A78BFA", href: "/admin/payments" },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Overview</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>Platform health at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, accent, href }) => (
          <a
            key={label}
            href={href}
            className="rounded-xl p-5 border block transition-colors hover:bg-white/[0.02]"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "#5A5750" }}>{label}</span>
              <Icon size={14} style={{ color: accent }} />
            </div>
            <span className="text-2xl font-bold" style={{ color: "#F0EDE6" }}>{value}</span>
          </a>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ListingsTrendChart data={listingTrend} />
        </div>
        <StatusDonutChart data={statusSlices} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueTrendChart data={revenueTrend} />
        </div>
        <TopAgentsTable agents={topAgents} />
      </div>

      {/* Pending queue */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <h2 className="text-sm font-medium" style={{ color: "#F0EDE6" }}>Awaiting Approval</h2>
          <a href="/admin/listings?status=PENDING" className="text-xs" style={{ color: "#C9A84C" }}>
            View all →
          </a>
        </div>

        {recentPending.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm" style={{ color: "#5A5750" }}>
            No pending listings — all clear ✓
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {recentPending.map((l) => (
              <div key={l.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: "#F0EDE6" }}>{l.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#5A5750" }}>
                    {l.city}, {l.county} · by {l.agent.name}
                  </p>
                </div>
                <a
                  href={`/admin/listings/${l.id}`}
                  className="text-xs px-3 py-1.5 rounded-lg border transition-colors hover:bg-[#C9A84C]/10"
                  style={{ borderColor: "rgba(201,168,76,0.3)", color: "#C9A84C" }}
                >
                  Review
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
