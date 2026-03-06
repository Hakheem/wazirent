"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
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

/** Used by agent dashboard — basic lead with listing + buyer info */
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

/** Used by the leads page UI — richer type with phone, readAt, agent on listing.
 *  readAt is optional because it requires the field to exist in your Prisma schema.
 *  If you haven't added it yet run:
 *    prisma migrate dev --name add_lead_read_at
 *  after adding `readAt DateTime?` to the Lead model in schema.prisma.
 */
export type LeadWithListing = {
  id:        string;
  message:   string | null;
  createdAt: Date;
  readAt:    Date | null;
  user: {
    id:    string;
    name:  string | null;
    email: string;
    image: string | null;
    phone: string | null;
  };
  listing: {
    id:     string;
    slug:   string;
    title:  string;
    type:   string;
    city:   string;
    county: string;
    price:  number;
    images: string[];
    agent: {
      id:   string;
      name: string | null;
    };
  };
};

// ─── Shared Prisma include ────────────────────────────────────────────────────

const LEAD_INCLUDE = {
  user: {
    select: {
      id:    true,
      name:  true,
      email: true,
      image: true,
      phone: true,
    },
  },
  listing: {
    select: {
      id:     true,
      slug:   true,
      title:  true,
      type:   true,
      city:   true,
      county: true,
      price:  true,
      images: true,
      agent:  { select: { id: true, name: true } },
    },
  },
} as const;

// Serialize Decimal price → number. No toNumber() — just Number() which handles
// both JS numbers and Prisma Decimal objects safely.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeLead(l: any): LeadWithListing {
  return {
    ...l,
    listing: {
      ...l.listing,
      price: Number(l.listing.price),
    },
  };
}

// ─── Create ───────────────────────────────────────────────────────────────────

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
    if ((err as { code?: string })?.code === "P2002")
      return { ok: true, alreadyExists: true };
    console.error("[createLead]", err);
    return { ok: false, error: "Failed to send enquiry. Please try again." };
  }
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function hasLead(listingId: string): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return false;
  const lead = await prisma.lead.findFirst({
    where:  { listingId, userId: session.user.id },
    select: { id: true },
  });
  return !!lead;
}

/** Agent: get their own leads — basic, for dashboard stat cards */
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
          id: true, slug: true, title: true,
          city: true, county: true, images: true, price: true,
        },
      },
      user: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  return { ok: true as const, leads: leads as unknown as LeadWithDetails[] };
}

/** Agent: paginated leads for the /dashboard/leads page */
export async function getAgentLeadsPaged(opts: { unread?: boolean; page?: number } = {}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return { ok: false as const, error: "Unauthorized.", leads: [] as LeadWithListing[], total: 0, pages: 1 };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false as const, error: "Forbidden.", leads: [] as LeadWithListing[], total: 0, pages: 1 };

  const { unread, page = 1 } = opts;
  const PAGE = 20;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = { agentId: session.user.id };
  if (unread) where.readAt = null;

  const [raw, total] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE, skip: (page - 1) * PAGE, include: LEAD_INCLUDE }),
    prisma.lead.count({ where }),
  ]);

  return {
    ok:    true as const,
    leads: raw.map(serializeLead),
    total,
    pages: Math.ceil(total / PAGE) || 1,
  };
}

/** Admin: all leads across the platform — paginated + search */
export async function getAdminLeads(opts: { q?: string; unread?: boolean; page?: number } = {}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return { ok: false as const, error: "Unauthorized.", leads: [] as LeadWithListing[], total: 0, pages: 1 };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "ADMIN")
    return { ok: false as const, error: "Forbidden.", leads: [] as LeadWithListing[], total: 0, pages: 1 };

  const { q, unread, page = 1 } = opts;
  const PAGE = 20;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {};
  if (unread) where.readAt = null;
  if (q && q.length >= 2) {
    where.OR = [
      { user:    { name:  { contains: q, mode: "insensitive" } } },
      { user:    { email: { contains: q, mode: "insensitive" } } },
      { listing: { title: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [raw, total] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE, skip: (page - 1) * PAGE, include: LEAD_INCLUDE }),
    prisma.lead.count({ where }),
  ]);

  return {
    ok:    true as const,
    leads: raw.map(serializeLead),
    total,
    pages: Math.ceil(total / PAGE) || 1,
  };
}

export async function getLeadById(id: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      listing: {
        select: { id: true, slug: true, title: true, city: true, county: true, images: true, price: true },
      },
      user: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  if (!lead) return null;
  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "ADMIN" && lead.agentId !== session.user.id) return null;
  return lead as unknown as LeadWithDetails;
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN") return { ok: false, error: "Only agents can update leads." };

  const lead = await prisma.lead.findUnique({ where: { id }, select: { agentId: true } });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (role !== "ADMIN" && lead.agentId !== session.user.id) return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.update({ where: { id }, data: { status } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update lead." };
  }
}

export async function updateLeadMessage(id: string, message: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const lead = await prisma.lead.findUnique({ where: { id }, select: { agentId: true } });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (lead.agentId !== session.user.id) return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.update({ where: { id }, data: { message } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update note." };
  }
}

/** Mark a lead as read — requires `readAt DateTime?` in schema.prisma + migration */
export async function markLeadRead(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  const lead = await prisma.lead.findUnique({ where: { id }, select: { agentId: true } });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (role !== "ADMIN" && lead.agentId !== session.user.id) return { ok: false, error: "Permission denied." };

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma.lead.update as any)({ where: { id }, data: { readAt: new Date() } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to mark as read." };
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteLead(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  const lead = await prisma.lead.findUnique({ where: { id }, select: { agentId: true } });
  if (!lead) return { ok: false, error: "Lead not found." };
  if (role !== "ADMIN" && lead.agentId !== session.user.id) return { ok: false, error: "Permission denied." };

  try {
    await prisma.lead.delete({ where: { id } });
    revalidatePath("/dashboard/leads");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to delete lead." };
  }
}

