"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// Return type used by all admin actions
type AR = { ok: true } | { ok: false; error: string };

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
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to reinstate agent." };
  }
}

