"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// ─── Types ────────────────────────────────────────────────────────────────────
type AR = { ok: true } | { ok: false; error: string };

// ─── Auth guard ───────────────────────────────────────────────────────────────
async function requireAdmin(): Promise<{ id: string } | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const role = (session.user as { role?: string }).role;
  return role === "ADMIN" ? { id: session.user.id } : null;
}

// ─── Listings ─────────────────────────────────────────────────────────────────

export async function approveListing(id: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.listing.update({
      where: { id },
      data: {
        status: "ACTIVE",
        approvedAt: new Date(),
        approvedBy: admin.id,
        rejectionNote: null,
      },
    });
    revalidatePath("/admin/listings");
    revalidatePath(`/admin/listings/${id}`);
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to approve listing." };
  }
}

export async function rejectListing(id: string, note: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  if (!note.trim()) return { ok: false, error: "Rejection note is required." };
  try {
    await prisma.listing.update({
      where: { id },
      data: { status: "REJECTED", rejectionNote: note },
    });
    revalidatePath("/admin/listings");
    revalidatePath(`/admin/listings/${id}`);
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to reject listing." };
  }
}

export async function forceArchiveListing(id: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.listing.update({ where: { id }, data: { status: "ARCHIVED" } });
    revalidatePath("/admin/listings");
    revalidatePath(`/admin/listings/${id}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to archive listing." };
  }
}

// ─── Agents ───────────────────────────────────────────────────────────────────

export async function suspendAgent(userId: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.user.update({ where: { id: userId }, data: { isActive: false } });
    await prisma.listing.updateMany({
      where: { agentId: userId, status: { in: ["PENDING", "ACTIVE"] } },
      data: { status: "ARCHIVED" },
    });
    revalidatePath("/admin/agents");
    revalidatePath(`/admin/agents/${userId}`);
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to suspend agent." };
  }
}

export async function reinstateAgent(userId: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.user.update({ where: { id: userId }, data: { isActive: true } });
    revalidatePath("/admin/agents");
    revalidatePath(`/admin/agents/${userId}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to reinstate agent." };
  }
}

export async function deleteAgent(userId: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    // Archive all listings first, then delete user
    await prisma.listing.updateMany({
      where: { agentId: userId },
      data: { status: "ARCHIVED" },
    });
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin/agents");
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to delete agent." };
  }
}

// ─── Featured ─────────────────────────────────────────────────────────────────

export async function setListingFeatured(id: string, days: number): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  if (![7, 14, 30, 90].includes(days)) return { ok: false, error: "Invalid duration." };

  try {
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { featuredUntil: true },
    });

    if (!listing) return { ok: false, error: "Listing not found." };

    // If already featured and not expired, extend from current end date
    const base =
      listing.featuredUntil && new Date(listing.featuredUntil) > new Date()
        ? new Date(listing.featuredUntil)
        : new Date();

    const featuredUntil = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);

    await prisma.listing.update({
      where: { id },
      data: { featuredUntil },
    });

    revalidatePath("/admin/featured");
    revalidatePath(`/admin/listings/${id}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to set featured status." };
  }
}

export async function removeListingFeatured(id: string): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };
  try {
    await prisma.listing.update({
      where: { id },
      data: { featuredUntil: null },
    });
    revalidatePath("/admin/featured");
    revalidatePath(`/admin/listings/${id}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to remove featured status." };
  }
}

// ─── Settings ─────────────────────────────────────────────────────────────────

/**
 * Upserts multiple key-value settings in the `Setting` table.
 *
 * Required Prisma schema:
 *   model Setting {
 *     key   String @id
 *     value String
 *   }
 */
export async function updateSettings(data: Record<string, string>): Promise<AR> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Unauthorized." };

  // Validate: maintenance & autoApprove must be "true"|"false"
  const boolKeys = ["platform.maintenance", "listings.autoApprove", "listings.requirePhone"];
  for (const k of boolKeys) {
    if (data[k] !== undefined && !["true", "false"].includes(data[k])) {
      return { ok: false, error: `Invalid value for ${k}.` };
    }
  }

  // Validate numerics
  const numKeys = ["listings.maxImages", "featured.price7d", "featured.price14d", "featured.price30d", "featured.price90d"];
  for (const k of numKeys) {
    if (data[k] !== undefined && (isNaN(Number(data[k])) || Number(data[k]) < 0)) {
      return { ok: false, error: `${k} must be a positive number.` };
    }
  }

  try {
    await prisma.$transaction(
      Object.entries(data).map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        })
      )
    );
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to save settings." };
  }
}

// ─── Helper: get single setting ───────────────────────────────────────────────
export async function getSetting(key: string, fallback = ""): Promise<string> {
  try {
    const row = await prisma.setting.findUnique({ where: { key } });
    return row?.value ?? fallback;
  } catch {
    return fallback;
  }
}

