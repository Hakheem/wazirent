"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL!;

// Actual plan prices in KES — stored on the payment record for billing history
const PLAN_PRICES: Record<string, number> = {
  STARTER: 3600,
  PRO: 4860,
};

async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// ─── Start subscription checkout ─────────────────────────────────────────────
export async function initializeSubscription({
  plan,
  email,
  userId,
}: {
  plan: string;
  email: string;
  userId: string;
}): Promise<{ authorizationUrl?: string; error?: string }> {
  try {
    const normalised = plan.toUpperCase();
    if (!["STARTER", "PRO"].includes(normalised)) {
      return { error: "Invalid plan selected." };
    }

    const { initializeSubscriptionTransaction } =
      await import("@/lib/paystack");
    const data = await initializeSubscriptionTransaction({
      email,
      plan: normalised as "STARTER" | "PRO",
      metadata: { user_id: userId, plan: normalised },
      callbackUrl: `${APP_URL}/dashboard/subscription/callback`,
    });

    await prisma.payment.create({
      data: {
        userId,
        reference: data.reference,
        type: "subscription",
        plan: normalised,
        // Store the actual plan price so billing history shows the correct amount
        amount: PLAN_PRICES[normalised] ?? 0,
        status: "pending",
      },
    });

    return { authorizationUrl: data.authorization_url };
  } catch (err) {
    console.error("[initializeSubscription]", err);
    return { error: "Could not start subscription checkout." };
  }
}

// ─── Cancel subscription ──────────────────────────────────────────────────────
export async function cancelSubscription(
  subscriptionCode: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session) return { success: false, error: "Unauthorized" };

    const sub = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    if (!sub || sub.paystackSubscriptionId !== subscriptionCode) {
      return { success: false, error: "Subscription not found." };
    }

    const { fetchSubscription, disableSubscription } =
      await import("@/lib/paystack");
    const pSub = await fetchSubscription(subscriptionCode);
    await disableSubscription(subscriptionCode, pSub.email_token);

    await prisma.subscription.update({
      where: { userId: session.user.id },
      data: { status: "CANCELLED" },
    });

    revalidatePath("/dashboard/subscription");
    return { success: true };
  } catch (err) {
    console.error("[cancelSubscription]", err);
    return { success: false, error: "Failed to cancel subscription." };
  }
}

// ─── Feature a listing (one-time payment) ────────────────────────────────────
export async function initializeFeaturedPayment(
  listingId: string,
): Promise<{ authorizationUrl?: string; error?: string }> {
  try {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    const userId = session.user.id;

    const sub = await prisma.subscription.findUnique({ where: { userId } });
    if (!sub || sub.status !== "ACTIVE") {
      return {
        error: "An active subscription is required to feature listings.",
      };
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId, agentId: userId },
    });
    if (!listing) return { error: "Listing not found." };

    if (listing.status !== "ACTIVE") {
      return { error: "Only active listings can be featured." };
    }

    if (listing.featuredUntil && listing.featuredUntil > new Date()) {
      return { error: "This listing is already featured." };
    }

    const { initializeFeaturedTransaction } = await import("@/lib/paystack");
    const data = await initializeFeaturedTransaction({
      email: session.user.email,
      listingId,
      userId,
      callbackUrl: `${APP_URL}/dashboard/listings/${listingId}?featured=success`,
    });

    await prisma.payment.create({
      data: {
        userId,
        reference: data.reference,
        type: "featured",
        amount: 125,
        status: "pending",
        listingId,
      },
    });

    return { authorizationUrl: data.authorization_url };
  } catch (err) {
    console.error("[initializeFeaturedPayment]", err);
    return { error: "Could not start featured checkout." };
  }
}

// ─── Check subscription status ────────────────────────────────────────────────
export async function getUserSubscriptionStatus(userId: string) {
  const sub = await prisma.subscription.findUnique({
    where: { userId },
    select: { plan: true, status: true, currentPeriodEnd: true },
  });

  if (!sub) return { hasSubscription: false, plan: null, isActive: false };

  const isActive =
    sub.status === "ACTIVE" ||
    sub.status === "TRIALING" ||
    (sub.status === "CANCELLED" &&
      sub.currentPeriodEnd != null &&
      sub.currentPeriodEnd > new Date());

  return { hasSubscription: true, plan: sub.plan, isActive };
}
