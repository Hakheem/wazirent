import prisma from "@/lib/prisma";
import { Star, Clock, CheckCircle2 } from "lucide-react";
import { FeaturedManager } from "./_components/FeaturedManager";

export const metadata = { title: "Featured · Admin" };

export default async function AdminFeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const { tab = "active", q = "" } = await searchParams;
  const now = new Date();

  const whereActive = {
    featuredUntil: { gt: now },
    status: "ACTIVE" as const,
    ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const whereExpired = {
    featuredUntil: { lte: now, not: null as any },
    ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const whereEligible = {
    status: "ACTIVE" as const,
    OR: [{ featuredUntil: null }, { featuredUntil: { lte: now } }],
    ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
  };

  const [activeFeatured, expiredFeatured, eligibleListings, counts] = await Promise.all([
    prisma.listing.findMany({
      where: whereActive,
      orderBy: { featuredUntil: "asc" },
      take: 50,
      include: { agent: { select: { name: true, email: true } } },
    }),
    prisma.listing.findMany({
      where: whereExpired,
      orderBy: { featuredUntil: "desc" },
      take: 30,
      include: { agent: { select: { name: true, email: true } } },
    }),
    prisma.listing.findMany({
      where: whereEligible,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { agent: { select: { name: true, email: true } } },
    }),
    Promise.all([
      prisma.listing.count({ where: { featuredUntil: { gt: now }, status: "ACTIVE" } }),
      prisma.listing.count({ where: { featuredUntil: { not: null, lte: now } } }),
    ]),
  ]);

  const [activeCount, expiredCount] = counts;

  const statCards = [
    { label: "Currently Featured", value: activeCount, icon: Star,         accent: "#C9A84C" },
    { label: "Expired Feature",    value: expiredCount, icon: Clock,        accent: "#F87171" },
    { label: "Eligible Listings",  value: eligibleListings.length, icon: CheckCircle2, accent: "#34D399" },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Featured Listings</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>
          Manage which listings get premium placement.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xl p-5 border"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "#5A5750" }}>
                {label}
              </span>
              <Icon size={13} style={{ color: accent }} />
            </div>
            <span className="text-2xl font-bold" style={{ color: "#F0EDE6" }}>{value}</span>
          </div>
        ))}
      </div>

      <FeaturedManager
        active={activeFeatured as any}
        expired={expiredFeatured as any}
        eligible={eligibleListings as any}
        tab={tab}
        q={q}
      />
    </div>
  );
}

