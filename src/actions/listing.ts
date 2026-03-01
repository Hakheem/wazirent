"use server";

import { auth } from "@/lib/auth";
import prisma  from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export type CreateListingPayload = {
  title:       string;
  description: string;
  type:        string;
  price:       number;
  priceNote?:  string;
  address:     string;
  city:        string;
  county:      string;
  beds?:       number | null;
  baths?:      number | null;
  sizeSqm?:    number | null;
  amenities?:  string[];
  images:      string[];
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function uniqueSlug(base: string) {
  let slug    = slugify(base);
  let attempt = slug;
  let suffix  = 0;

  while (await prisma.listing.findUnique({ where: { slug: attempt } })) {
    suffix++;
    attempt = `${slug}-${suffix}`;
  }
  return attempt;
}

// Plan listing caps
const LISTING_CAPS: Record<string, number> = {
  FREE:    5,
  STARTER: 40,
  PRO:     100,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

/**
 * Create a new listing (AGENT / ADMIN only).
 * Enforces subscription listing caps for agents.
 */
export async function createListing(
  data: CreateListingPayload
): Promise<ActionResult & { slug?: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false, error: "Only agents can create listings." };

  // Validate
  if (!data.title?.trim())        return { ok: false, error: "Title is required." };
  if (!data.type)                 return { ok: false, error: "Listing type is required." };
  if (!data.price || data.price <= 0) return { ok: false, error: "Valid price is required." };
  if (!data.address?.trim())      return { ok: false, error: "Address is required." };
  if (!data.city?.trim())         return { ok: false, error: "City is required." };
  if (!data.county?.trim())       return { ok: false, error: "County is required." };
  if (!data.images?.length)       return { ok: false, error: "At least one photo is required." };

  // Enforce listing cap for agents
  if (role === "AGENT") {
    const sub = await prisma.subscription.findUnique({
      where:  { userId: session.user.id },
      select: { plan: true },
    });
    const cap = LISTING_CAPS[sub?.plan ?? "FREE"] ?? 5;
    const activeCount = await prisma.listing.count({
      where: { agentId: session.user.id, status: { in: ["PENDING", "ACTIVE"] } },
    });
    if (activeCount >= cap) {
      return {
        ok:    false,
        error: `You've reached your ${sub?.plan ?? "FREE"} plan limit of ${cap} listings. Upgrade to add more.`,
      };
    }
  }

  try {
    const slug = await uniqueSlug(`${data.title} ${data.city}`);

    const listing = await prisma.listing.create({
      data: {
        slug,
        title:       data.title.trim(),
        description: data.description.trim(),
        type:        data.type        as never,
        status:      "PENDING",
        price:       data.price,
        priceNote:   data.priceNote   ?? null,
        address:     data.address.trim(),
        city:        data.city.trim(),
        county:      data.county.trim(),
        beds:        data.beds        ?? null,
        baths:       data.baths       ?? null,
        sizeSqm:     data.sizeSqm     ?? null,
        amenities:   data.amenities   ?? [],
        images:      data.images,
        agentId:     session.user.id,
      },
      select: { slug: true },
    });

    revalidatePath("/dashboard/listings");
    return { ok: true, slug: listing.slug };
  } catch (err) {
    console.error("[createListing]", err);
    return { ok: false, error: "Failed to create listing. Please try again." };
  }
}

/**
 * Update an existing listing (owner or ADMIN only).
 */
export async function updateListing(
  id: string,
  data: Partial<CreateListingPayload>
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";

  const listing = await prisma.listing.findUnique({
    where:  { id },
    select: { agentId: true },
  });
  if (!listing) return { ok: false, error: "Listing not found." };

  // Must be the owner or an admin
  if (role !== "ADMIN" && listing.agentId !== session.user.id)
    return { ok: false, error: "You don't have permission to edit this listing." };

  try {
    await prisma.listing.update({
      where: { id },
      data: {
        ...(data.title       && { title:       data.title.trim()       }),
        ...(data.description && { description: data.description.trim() }),
        ...(data.type        && { type:        data.type as never      }),
        ...(data.price       && { price:       data.price              }),
        ...(data.priceNote   && { priceNote:   data.priceNote          }),
        ...(data.address     && { address:     data.address.trim()     }),
        ...(data.city        && { city:        data.city.trim()        }),
        ...(data.county      && { county:      data.county.trim()      }),
        beds:      data.beds      ?? undefined,
        baths:     data.baths     ?? undefined,
        sizeSqm:   data.sizeSqm   ?? undefined,
        amenities: data.amenities ?? undefined,
        images:    data.images    ?? undefined,
        // Reset to pending so admin re-reviews changes
        status: "PENDING",
      },
    });

    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    console.error("[updateListing]", err);
    return { ok: false, error: "Failed to update listing." };
  }
}

/**
 * Archive (soft-delete) a listing — agent can only archive their own.
 */
export async function archiveListing(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";

  const listing = await prisma.listing.findUnique({
    where:  { id },
    select: { agentId: true },
  });
  if (!listing) return { ok: false, error: "Listing not found." };

  if (role !== "ADMIN" && listing.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  try {
    await prisma.listing.update({
      where: { id },
      data:  { status: "ARCHIVED" },
    });

    revalidatePath("/dashboard/listings");
    return { ok: true };
  } catch (err) {
    console.error("[archiveListing]", err);
    return { ok: false, error: "Failed to archive listing." };
  }
}

/**
 * Get all listings for the current agent — used in dashboard/listings page.
 */
export async function getMyListings() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false as const, error: "Unauthorized.", listings: [] };

  const listings = await prisma.listing.findMany({
    where:   { agentId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id:          true,
      slug:        true,
      title:       true,
      type:        true,
      status:      true,
      price:       true,
      priceNote:   true,
      city:        true,
      county:      true,
      beds:        true,
      baths:       true,
      images:      true,
      createdAt:   true,
      featuredUntil: true,
      _count: { select: { leads: true } },
    },
  });

  return { ok: true as const, listings };
}

/**
 * Get dashboard overview stats for the current agent.
 */
export async function getDashboardStats() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const userId = session.user.id;

  const [listingStats, leadCount, subscription] = await Promise.all([
    prisma.listing.groupBy({
      by:     ["status"],
      where:  { agentId: userId },
      _count: { _all: true },
    }),
    prisma.lead.count({ where: { agentId: userId } }),
    prisma.subscription.findUnique({
      where:  { userId },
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

