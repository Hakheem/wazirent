"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const ListingSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  type: z.enum(["FOR_SALE", "FOR_RENT", "AIRBNB", "SHORT_LET", "LEASE", "LAND_FOR_SALE", "COMMERCIAL"]),
  price: z.number().positive(),
  priceNote: z.string().optional().nullable(),
  address: z.string().min(3),
  city: z.string().min(2),
  county: z.string().min(2),
  beds: z.number().nullable().optional(),
  baths: z.number().nullable().optional(),
  sizeSqm: z.number().nullable().optional(),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string()).min(1),
});

export type CreateListingPayload = z.infer<typeof ListingSchema>;

export type ActionResult = 
  | { ok: true; slug?: string; listings?: any } 
  | { ok: false; error: string };

function slugify(text: string) {
  return text.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function generateUniqueSlug(title: string, city: string) {
  const base = slugify(`${title} ${city}`);
  const existing = await prisma.listing.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true }
  });

  if (existing.length === 0) return base;

  const slugList = existing.map(e => e.slug);
  let suffix = 1;
  let attempt = `${base}-${suffix}`;
  while (slugList.includes(attempt)) {
    suffix++;
    attempt = `${base}-${suffix}`;
  }
  return attempt;
}

const LISTING_CAPS: Record<string, number> = { FREE: 5, STARTER: 40, PRO: 100 };

export async function createListing(data: CreateListingPayload): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as any).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN") 
    return { ok: false, error: "Only agents can create listings." };

  const validation = ListingSchema.safeParse(data);
  if (!validation.success) return { ok: false, error: validation.error.issues[0].message };

  if (role === "AGENT") {
    const sub = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { plan: true }
    });
    const cap = LISTING_CAPS[sub?.plan ?? "FREE"] ?? 5;
    const activeCount = await prisma.listing.count({
      where: { agentId: session.user.id, status: { in: ["PENDING", "ACTIVE"] } },
    });
    if (activeCount >= cap) return { ok: false, error: `Reached ${sub?.plan ?? "FREE"} plan limit.` };
  }

  try {
    const slug = await generateUniqueSlug(data.title, data.city);
    const listing = await prisma.listing.create({
      data: {
        ...data,
        slug,
        agentId: session.user.id,
        status: "PENDING",
      },
    });
    revalidatePath("/dashboard/listings");
    return { ok: true, slug: listing.slug };
  } catch (err) {
    return { ok: false, error: "Failed to create listing." };
  }
}

export async function updateListing(id: string, data: Partial<CreateListingPayload>): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  try {
    await prisma.listing.update({
      where: { id, agentId: session.user.id },
      data: { 
        ...data, 
        status: "PENDING" 
      },
    });
    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Failed to update listing." };
  }
}

export async function deleteListing(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  try {
    await prisma.listing.delete({ where: { id, agentId: session.user.id } });
    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Failed to delete listing." };
  }
}

export async function archiveListing(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  try {
    await prisma.listing.update({
      where: { id, agentId: session.user.id },
      data: { status: "ARCHIVED" },
    });
    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Failed to archive listing." };
  }
}

export async function featureListing(id: string, paystackRef: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  try {
    await prisma.listing.update({
      where: { id, agentId: session.user.id },
      data: {
        featuredUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 
      }
    });
    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Payment verification failed." };
  }
}

/**
 * FIXED: Renamed from getMyListings to getAgentListings 
 * to match the imports in your Dashboard page.
 */
export async function getAgentListings() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false as const, error: "Unauthorized.", listings: [] };

  const listings = await prisma.listing.findMany({
    where: { agentId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { leads: true } } }
  });
  return { ok: true as const, listings };
}

export async function getDashboardStats() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const userId = session.user.id;
  const [listingStats, leadCount, subscription] = await Promise.all([
    prisma.listing.groupBy({
      by: ["status"],
      where: { agentId: userId },
      _count: { _all: true },
    }),
    prisma.lead.count({ where: { agentId: userId } }),
    prisma.subscription.findUnique({
      where: { userId },
      select: { plan: true, status: true, trialEndsAt: true },
    }),
  ]);

  const totalListings  = listingStats.reduce((s, g) => s + g._count._all, 0);
  const activeListings = listingStats.find((g) => g.status === "ACTIVE")?._count._all  ?? 0;
  const pendingCount   = listingStats.find((g) => g.status === "PENDING")?._count._all ?? 0;

  const trialDaysLeft = subscription?.trialEndsAt
    ? Math.max(0, Math.ceil((subscription.trialEndsAt.getTime() - Date.now()) / 86_400_000))
    : null;

  return {
    totalListings,
    activeListings,
    pendingCount,
    leadCount,
    subscription,
    trialDaysLeft,
    onTrial: subscription?.status === "TRIALING",
  };
}

