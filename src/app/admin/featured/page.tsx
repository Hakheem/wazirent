

import prisma from "@/lib/prisma";
import { Star, Clock, CheckCircle2 } from "lucide-react";
import { FeaturedManager, type FeaturedListingItem } from "./_components/FeaturedManager";
import { Prisma } from "@/generated/prisma/client";

export const metadata = { title: "Featured · Admin" };
export const dynamic = "force-dynamic";

export default async function AdminFeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const { tab = "active", q = "" } = await searchParams;
  const now = new Date();

  const searchFilter: Prisma.ListingWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
          { agent: { name: { contains: q, mode: "insensitive" } } },
        ],
      }
    : {};

  const whereActive: Prisma.ListingWhereInput = {
    AND: [
      searchFilter,
      { featuredUntil: { gt: now } },
      { status: "ACTIVE" },
    ],
  };

  const whereExpired: Prisma.ListingWhereInput = {
    AND: [
      searchFilter,
      { featuredUntil: { not: null, lte: now } },
    ],
  };

  const whereEligible: Prisma.ListingWhereInput = {
    AND: [
      searchFilter,
      { status: "ACTIVE" },
      {
        OR: [{ featuredUntil: null }, { featuredUntil: { lte: now } }],
      },
    ],
  };

  const [
    activeFeatured,
    expiredFeatured,
    eligibleListings,
    activeCount,
    expiredCount,
    eligibleCount,
  ] = await Promise.all([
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
    prisma.listing.count({
      where: { featuredUntil: { gt: now }, status: "ACTIVE" },
    }),
    prisma.listing.count({
      where: { featuredUntil: { not: null, lte: now } },
    }),
    prisma.listing.count({
      where: {
        status: "ACTIVE",
        OR: [{ featuredUntil: null }, { featuredUntil: { lte: now } }],
      },
    }),
  ]);

  const serialize = (rows: typeof activeFeatured): FeaturedListingItem[] =>
    rows.map((l) => ({
      id: l.id,
      title: l.title,
      city: l.city,
      county: l.county,
      status: String(l.status),
      images: l.images,
      featuredUntil: l.featuredUntil ? l.featuredUntil.toISOString() : null,
      agent: {
        name: l.agent.name,
        email: l.agent.email,
      },
    }));

  const statCards = [
    { label: "Currently Featured", value: activeCount, icon: Star, accent: "#C9A84C" },
    { label: "Expired Feature", value: expiredCount, icon: Clock, accent: "#F87171" },
    { label: "Eligible Listings", value: eligibleCount, icon: CheckCircle2, accent: "#34D399" },
  ];

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl" style={{ color: "#F0EDE6" }}>
          Featured Listings
        </h1>
        <p className="mt-1 text-sm" style={{ color: "#8A8680" }}>
          Manage which listings get premium placement.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xl border p-5"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span
                className="text-[11px] uppercase tracking-widest"
                style={{ color: "#5A5750" }}
              >
                {label}
              </span>
              <Icon size={13} style={{ color: accent }} />
            </div>
            <span className="text-2xl font-bold tabular-nums" style={{ color: "#F0EDE6" }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      <FeaturedManager
        active={serialize(activeFeatured)}
        expired={serialize(expiredFeatured)}
        eligible={serialize(eligibleListings)}
        counts={{
          active: activeCount,
          expired: expiredCount,
          eligible: eligibleCount,
        }}
        tab={tab}
        q={q}
      />
    </div>
  );
}
