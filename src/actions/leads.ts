"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";        // ← default import (fixes the TS error)
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// ─── Types ────────────────────────────────────────────────────────────────────

export type LeadResult =
  | { ok: true; alreadyExists?: boolean }
  | { ok: false; error: string };

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "VIEWING_SCHEDULED"
  | "CLOSED"
  | "LOST";

export type LeadWithDetails = {
  id:        string;
  status:    LeadStatus;
  message:   string | null;
  createdAt: Date;
  updatedAt: Date;
  listing: {
    id:     string;
    slug:   string;
    title:  string;
    city:   string;
    county: string;
    images: string[];
    price:  number;
  };
  user: {
    id:    string;
    name:  string;
    email: string;
    image: string | null;
  };
};

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a lead for a listing (USER role only).
 * One lead per user per listing (unique[userId, listingId] in schema).
 * Returns alreadyExists:true if they've already enquired — no error shown.
 */
export async function createLead(listingId: string): Promise<LeadResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "auth_required" };

  const userId = session.user.id;
  const role   = (session.user as { role?: string }).role ?? "USER";

  if (role === "AGENT" || role === "ADMIN")
    return { ok: false, error: "Agents cannot enquire on listings." };

  const listing = await prisma.listing.findUnique({
    where:  { id: listingId, status: "ACTIVE" },
    select: { agentId: true },
  });
  if (!listing)
    return { ok: false, error: "Listing not found or no longer available." };

  if (listing.agentId === userId)
    return { ok: false, error: "You cannot enquire on your own listing." };

  try {
    await prisma.lead.create({
      data: { listingId, userId, agentId: listing.agentId },
    });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch (err: unknown) {
    // P2002 = unique constraint violation = duplicate lead
    if ((err as { code?: string })?.code === "P2002") {
      return { ok: true, alreadyExists: true };
    }
    console.error("[createLead]", err);
    return { ok: false, error: "Failed to send enquiry. Please try again." };
  }
}

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Check if the current user already has a lead for a listing.
 * Used server-side on the slug page to pre-populate button state.
 */
export async function hasLead(listingId: string): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return false;

  const lead = await prisma.lead.findFirst({
    where:  { listingId, userId: session.user.id },
    select: { id: true },
  });
  return !!lead;
}

/**
 * Get all leads for the current agent — used on /dashboard/leads.
 * Includes the buyer's name + email and listing info.
 */
export async function getAgentLeads(statusFilter?: LeadStatus) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false as const, error: "Unauthorized.", leads: [] };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false as const, error: "Only agents can view leads.", leads: [] };

  const leads = await prisma.lead.findMany({
    where: {
      agentId: session.user.id,
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        select: {
          id:     true,
          slug:   true,
          title:  true,
          city:   true,
          county: true,
          images: true,
          price:  true,
        },
      },
      user: {
        select: {
          id:    true,
          name:  true,
          email: true,
          image: true,
        },
      },
    },
  });

  return { ok: true as const, leads: leads as unknown as LeadWithDetails[] };
}

/**
 * Get a single lead by ID — verifies ownership.
 */
export async function getLeadById(id: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      listing: {
        select: {
          id: true, slug: true, title: true,
          city: true, county: true, images: true, price: true,
        },
      },
      user: {
        select: { id: true, name: true, email: true, image: true },
      },
    },
  });

  if (!lead) return null;

  // Agents can only see their own leads
  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "ADMIN" && lead.agentId !== session.user.id) return null;

  return lead as unknown as LeadWithDetails;
}

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update a lead's status — agent only, on their own leads.
 */
export async function updateLeadStatus(
  id: string,
  status: LeadStatus
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false, error: "Only agents can update leads." };

  const lead = await prisma.lead.findUnique({
    where:  { id },
    select: { agentId: true },
  });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (role !== "ADMIN" && lead.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.update({ where: { id }, data: { status } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update lead." };
  }
}

/**
 * Add or update a message/note on a lead (agent's own note, visible to them only).
 */
export async function updateLeadMessage(
  id: string,
  message: string
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const lead = await prisma.lead.findUnique({
    where:  { id },
    select: { agentId: true },
  });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (lead.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.update({ where: { id }, data: { message } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update note." };
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

/**
 * Delete a lead — agent can delete leads on their own listings.
 * Also used by ADMIN.
 */
export async function deleteLead(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  const lead = await prisma.lead.findUnique({
    where:  { id },
    select: { agentId: true },
  });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (role !== "ADMIN" && lead.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.delete({ where: { id } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to delete lead." };
  }
}

