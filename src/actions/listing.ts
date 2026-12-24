"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const ListingSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  type: z.enum([
    "FOR_SALE",
    "FOR_RENT",
    "AIRBNB",
    "SHORT_LET",
    "LEASE",
    "LAND_FOR_SALE",
    "COMMERCIAL",
  ]),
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
  | { ok: true; slug?: string }
  | { ok: false; error: string };

// ─── Types ────────────────────────────────────────────────────────────────────

/** * CRITICAL: In Next.js 15, fields passed to 'use client' components
 * must be primitives (strings, numbers, booleans).
 */
export type ListingWithAgent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  priceNote: string | null;
  images: string[];
  type: string;
  status: string;
  address: string;
  city: string;
  county: string;
  beds: number | null;
  baths: number | null;
  sizeSqm: number | null;
  amenities: string[];
  featuredUntil: string | null; // Changed from Date to string for serialization
  createdAt: string; // Changed from Date to string for serialization
  agent: {
    id: string;
    name: string | null;
    image: string | null;
    agencyName: string | null;
    agentType: string | null;
    county: string | null;
    town: string | null;
    pitch?: string | null;
    earbLicense?: string | null;
  };
};

export type ListingFilters = {
  q?: string;
  type?: string;
  county?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  amenities?: string[];
  sort?: "latest" | "price_asc" | "price_desc";
  page?: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** * CRITICAL SERIALIZATION: Converts Prisma Decimal → number
 * and Prisma Date → ISO string to prevent boundary crashes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeListing(l: any): ListingWithAgent {
  return {
    ...l,
    price: Number(l.price),
    createdAt:
      l.createdAt instanceof Date ? l.createdAt.toISOString() : l.createdAt,
    featuredUntil:
      l.featuredUntil instanceof Date
        ? l.featuredUntil.toISOString()
        : l.featuredUntil,
  };
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function generateUniqueSlug(title: string, city: string) {
  const base = slugify(`${title} ${city}`);
  const existing = await prisma.listing.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  if (existing.length === 0) return base;
  const slugList = existing.map((e) => e.slug);
  let suffix = 1,
    attempt = `${base}-${suffix}`;
  while (slugList.includes(attempt)) attempt = `${base}-${++suffix}`;
  return attempt;
}

const LISTING_CAPS: Record<string, number> = { FREE: 5, STARTER: 40, PRO: 100 };

const AGENT_SELECT = {
  id: true,
  name: true,
  image: true,
  agencyName: true,
  agentType: true,
  county: true,
  town: true,
} as const;

const PAGE_SIZE = 16;

export async function getActiveListings(filters: ListingFilters = {}) {
  try {
    const {
      q,
      type,
      county,
      minPrice,
      maxPrice,
      beds,
      baths,
      amenities,
      sort = "latest",
      page = 1,
    } = filters;

    console.log("🔍 Filters received:", {
      q,
      type,
      county,
      minPrice,
      maxPrice,
      beds,
      baths,
      amenities,
      sort,
      page,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = { status: "ACTIVE" };

    if (q && q.length >= 3) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { county: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { address: { contains: q, mode: "insensitive" } },
      ];
    }
    if (type) where.type = type;
    if (county) where.county = county;
    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice ? { gte: minPrice } : {}),
        ...(maxPrice ? { lte: maxPrice } : {}),
      };
    }
    if (beds && beds > 0) where.beds = { gte: beds };
    if (baths && baths > 0) where.baths = { gte: baths };

    if (amenities && amenities.length > 0) {
      where.amenities = { hasEvery: amenities };
    }

    console.log("📦 Prisma where clause:", JSON.stringify(where, null, 2));

    const orderBy =
      sort === "price_asc"
        ? { price: "asc" as const }
        : sort === "price_desc"
          ? { price: "desc" as const }
          : { createdAt: "desc" as const };

    // Run queries separately instead of Promise.all to isolate errors
    const raw = await prisma.listing.findMany({
      where,
      orderBy,
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      include: { agent: { select: AGENT_SELECT } },
    });

    const total = await prisma.listing.count({ where });

    console.log(`✅ Found ${total} listings, returning ${raw.length}`);

    return {
      listings: raw.map(serializeListing),
      total,
      pages: Math.ceil(total / PAGE_SIZE) || 1,
      page,
    };
  } catch (error) {
    console.error("Error in getActiveListings:", error);
    // Return empty result on error instead of crashing
    return {
      listings: [],
      total: 0,
      pages: 1,
      page: 1,
    };
  }
}

export async function getFeaturedListings(): Promise<ListingWithAgent[]> {
  const raw = await prisma.listing.findMany({
    where: {
      status: "ACTIVE",
      featuredUntil: { gt: new Date() },
    },
    orderBy: { featuredUntil: "desc" },
    take: 8,
    include: { agent: { select: AGENT_SELECT } },
  });
  return raw.map(serializeListing);
}

export async function getListingBySlug(slug: string) {
  const raw = await prisma.listing.findUnique({
    where: { slug },
    include: {
      agent: {
        select: { ...AGENT_SELECT, pitch: true, earbLicense: true },
      },
    },
  });
  if (!raw || raw.status !== "ACTIVE") return null;
  return serializeListing(raw);
}

export async function getSiteStats() {
  const [totalListings, activeListings, featuredListings, agents] =
    await Promise.all([
      prisma.listing.count(),
      prisma.listing.count({ where: { status: "ACTIVE" } }),
      prisma.listing.count({ where: { featuredUntil: { gt: new Date() } } }),
      prisma.user.count({ where: { role: "AGENT", isActive: true } }),
    ]);
  const cities = await prisma.listing.groupBy({ by: ["city"] });
  return {
    totalListings,
    activeListings,
    featuredListings,
    agents,
    citiesCount: cities.length,
  };
}

export async function createListing(
  data: CreateListingPayload,
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false, error: "Only agents can create listings." };

  const validation = ListingSchema.safeParse(data);
  if (!validation.success) {
    console.error(
      "[createListing] Validation failed:",
      validation.error.format(),
    );
    return { ok: false, error: validation.error.issues[0].message };
  }

  if (role === "AGENT") {
    const sub = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { plan: true },
    });
    const cap = LISTING_CAPS[sub?.plan ?? "FREE"] ?? 5;
    const activeCount = await prisma.listing.count({
      where: {
        agentId: session.user.id,
        status: { in: ["PENDING", "ACTIVE"] },
      },
    });
    if (activeCount >= cap)
      return {
        ok: false,
        error: `You've reached your ${sub?.plan ?? "FREE"} plan limit of ${cap} listings.`,
      };
  }

  try {
    const slug = await generateUniqueSlug(data.title, data.city);
    const listing = await prisma.listing.create({
      data: { ...data, slug, agentId: session.user.id, status: "PENDING" },
    });
    revalidatePath("/dashboard/listings");
    return { ok: true, slug: listing.slug };
  } catch (error) {
    console.error("[createListing] Database error:", error);
    return { ok: false, error: "Failed to create listing." };
  }
}

export async function updateListing(
  id: string,
  data: Partial<CreateListingPayload>,
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.listing.update({
      where: { id, agentId: session.user.id },
      data: { ...data, status: "PENDING" },
    });
    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (error) {
    console.error("[updateListing] Error updating listing:", error);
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
  } catch (error) {
    console.error("[deleteListing] Error deleting listing:", error);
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
  } catch (error) {
    console.error("[archiveListing] Error archiving listing:", error);
    return { ok: false, error: "Failed to archive listing." };
  }
}

export async function featureListing(
  id: string,
  _paystackRef?: string,
  days = 7,
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { agentId: true, status: true, featuredUntil: true },
  });
  if (!listing) return { ok: false, error: "Listing not found." };
  if (listing.status !== "ACTIVE")
    return { ok: false, error: "Only active listings can be featured." };
  if (role !== "ADMIN" && listing.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  try {
    const now = new Date();
    const base =
      listing.featuredUntil && listing.featuredUntil > now
        ? listing.featuredUntil
        : now;
    const featuredUntil = new Date(base.getTime() + days * 86_400_000);
    await prisma.listing.update({ where: { id }, data: { featuredUntil } });
    revalidatePath("/dashboard/listings");
    revalidatePath("/properties");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to feature listing." };
  }
}


export async function getRandomNonFeaturedListings(
  limit = 8,
): Promise<ListingWithAgent[]> {
  try {
    const now = new Date();
    const raw = await prisma.listing.findMany({
      where: {
        status: "ACTIVE",
        OR: [
          { featuredUntil: null },
          { featuredUntil: { lte: now } },
        ],
      },
      include: { agent: { select: AGENT_SELECT } },
    });

    // Fisher-Yates shuffle for a fresh random order on every refresh
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }

    return raw.slice(0, limit).map(serializeListing);
  } catch (error) {
    console.error("Error in getRandomNonFeaturedListings:", error);
    return [];
  }
}





// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getAgentListings() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return { ok: false as const, error: "Unauthorized.", listings: [] };
  const listings = await prisma.listing.findMany({
    where: { agentId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { leads: true } } },
  });
  return { ok: true as const, listings: listings.map(serializeListing) };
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

  return {
    totalListings: listingStats.reduce((s, g) => s + g._count._all, 0),
    activeListings:
      listingStats.find((g) => g.status === "ACTIVE")?._count._all ?? 0,
    pendingCount:
      listingStats.find((g) => g.status === "PENDING")?._count._all ?? 0,
    leadCount,
    // Robust serialization for subscription dates as well
    subscription: subscription
      ? {
          ...subscription,
          trialEndsAt: subscription.trialEndsAt?.toISOString() || null,
        }
      : null,
    trialDaysLeft: subscription?.trialEndsAt
      ? Math.max(
          0,
          Math.ceil(
            (subscription.trialEndsAt.getTime() - Date.now()) / 86_400_000,
          ),
        )
      : null,
    onTrial: subscription?.status === "TRIALING",
  };
}
