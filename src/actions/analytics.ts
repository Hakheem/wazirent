"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export type DailyLeadPoint = { date: string; count: number };

export type TopListing = {
  id:        string;
  title:     string;
  slug:      string;
  city:      string;
  leadCount: number;
  images:    string[];
};

export type StatusCount = { status: string; count: number };

export type AnalyticsData = {
  totalListings:    number;
  activeListings:   number;
  featuredListings: number;
  totalLeads:       number;
  unreadLeads:      number;
  listingsByStatus: StatusCount[];
  leadsByStatus:    StatusCount[];
  leadsOverTime:    DailyLeadPoint[];
  topListings:      TopListing[];
};

export async function getAgentAnalytics(): Promise<
  { ok: true; data: AnalyticsData } | { ok: false; error: string }
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role    = (session.user as { role?: string }).role ?? "USER";
  const isAdmin = role === "ADMIN";
  if (role !== "AGENT" && !isAdmin)
    return { ok: false, error: "Forbidden." };

  const agentId      = session.user.id;
  const listingWhere = isAdmin ? {} : { agentId };
  const leadWhere    = isAdmin ? {} : { agentId };

  const now           = new Date();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  // Unread leads — cast to `any` until `prisma db push` regenerates
  // the client with the new `readAt DateTime?` field on Lead.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const unreadWhere: any = { ...leadWhere, readAt: null };

  const [
    totalListings,
    activeListings,
    featuredListings,
    totalLeads,
    unreadLeads,
    listingsByStatusRaw,
    leadsByStatusRaw,
    recentLeads,
    topListingsRaw,
  ] = await Promise.all([
    prisma.listing.count({ where: listingWhere }),

    prisma.listing.count({ where: { ...listingWhere, status: "ACTIVE" } }),

    // Featured = featuredUntil set to a future date
    prisma.listing.count({
      where: { ...listingWhere, featuredUntil: { gt: now } },
    }),

    prisma.lead.count({ where: leadWhere }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (prisma.lead.count as any)({ where: unreadWhere }),

    prisma.listing.groupBy({
      by:    ["status"],
      where: listingWhere,
      _count: { id: true },
    }),

    prisma.lead.groupBy({
      by:    ["status"],
      where: leadWhere,
      _count: { id: true },
    }),

    prisma.lead.findMany({
      where:   { ...leadWhere, createdAt: { gte: thirtyDaysAgo } },
      select:  { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),

    prisma.listing.findMany({
      where:  listingWhere,
      select: {
        id:     true,
        title:  true,
        slug:   true,
        city:   true,
        images: true,
        _count: { select: { leads: true } },
      },
      orderBy: { leads: { _count: "desc" } },
      take:    5,
    }),
  ]);

  // Build daily lead buckets for the last 30 days
  const buckets = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const { createdAt } of recentLeads) {
    const key = new Date(createdAt).toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  const leadsOverTime: DailyLeadPoint[] = Array.from(buckets.entries()).map(
    ([date, count]) => ({ date, count })
  );

  return {
    ok: true,
    data: {
      totalListings,
      activeListings,
      featuredListings,
      totalLeads,
      unreadLeads,
      listingsByStatus: listingsByStatusRaw.map(r => ({
        status: r.status,
        count:  r._count.id,
      })),
      leadsByStatus: leadsByStatusRaw.map(r => ({
        status: r.status,
        count:  r._count.id,
      })),
      leadsOverTime,
      topListings: topListingsRaw.map(l => ({
        id:        l.id,
        title:     l.title,
        slug:      l.slug,
        city:      l.city,
        images:    l.images,
        leadCount: l._count.leads,
      })),
    },
  };
}
