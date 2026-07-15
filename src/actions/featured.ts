"use server";

// ── IMPORTANT ──────────────────────────────────────────────────────────────────
// "use server" files may ONLY export async functions (server actions).
// Re-exporting constants here causes Next.js to crash the entire module.
// Import FEATURED_PRICE_KES / FEATURED_DURATION_DAYS from @/lib/featured-config.
// ──────────────────────────────────────────────────────────────────────────────

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  FEATURED_DURATION_DAYS,
  FEATURED_AMOUNT_KOBO,
} from "@/lib/featured-config";

// Inline Paystack fetch — do NOT import from @/lib/paystack.
// paystack.ts has `import crypto from "crypto"` at module top level,
// which crashes Next.js bundler analysis on any file that imports it.
async function paystackInitialize(body: {
  email: string;
  amount: number;
  plan?: string;
  callback_url: string;
  metadata: Record<string, unknown>;
  channels: string[];
}): Promise<{
  authorization_url: string;
  access_code: string;
  reference: string;
}> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not set.");

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? `Paystack error ${res.status}`);
  }

  const json = (await res.json()) as {
    data: { authorization_url: string; access_code: string; reference: string };
  };
  return json.data;
}

// ─── initializeFeaturedPayment ────────────────────────────────────────────────

export async function initializeFeaturedPayment(
  listingId: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false, error: "Only agents can feature listings." };

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { agentId: true, status: true, featuredUntil: true },
  });

  if (!listing) return { ok: false, error: "Listing not found." };

  if (listing.status !== "ACTIVE")
    return { ok: false, error: "Only active listings can be featured." };

  if (role !== "ADMIN" && listing.agentId !== session.user.id)
    return { ok: false, error: "Permission denied." };

  if (listing.featuredUntil && listing.featuredUntil > new Date())
    return { ok: false, error: "This listing is already featured." };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  try {
    const planCode = process.env.PAYSTACK_FEATURED_PLAN_CODE;
    const paystackBody: Record<string, any> = {
      email: session.user.email!,
      callback_url: `${appUrl}/api/paystack/callback`,
      metadata: {
        payment_type: "featured",
        listing_id: listingId,
        user_id: session.user.id,
      },
      channels: ["card"],
    };

    if (planCode) {
      paystackBody.plan = planCode;
      paystackBody.amount = 0;
    } else {
      paystackBody.amount = FEATURED_AMOUNT_KOBO;
    }

    const data = await paystackInitialize(paystackBody as any);

    return { ok: true, url: data.authorization_url };
  } catch (err) {
    console.error("[initializeFeaturedPayment]", err);
    return {
      ok: false,
      error: "Failed to initialize payment. Please try again.",
    };
  }
}

// ─── applyFeaturedListing ─────────────────────────────────────────────────────

export async function applyFeaturedListing(
  listingId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const featuredUntil = new Date();
    featuredUntil.setDate(featuredUntil.getDate() + FEATURED_DURATION_DAYS);

    await prisma.listing.update({
      where: { id: listingId },
      data: { featuredUntil },
    });

    revalidatePath("/dashboard/listings");
    revalidatePath("/properties");
    return { ok: true };
  } catch (err) {
    console.error("[applyFeaturedListing]", err);
    return { ok: false, error: "Failed to apply featured status." };
  }
}
