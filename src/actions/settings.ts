"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProfileData = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  bio: string | null;
  image: string | null;
  role: string;
  plan: string | null;
};

export type SubscriptionInfo = {
  plan: string | null;
  status: string | null;
  nextPaymentDate: string | null;
  subscriptionCode: string | null;
};

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getProfile(): Promise<ProfileData | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const [user, sub] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, phone: true, image: true },
    }),
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      select: { plan: true },
    }),
  ]);
  if (!user) return null;

  const role = (session.user as { role?: string }).role ?? "USER";
  const extended = user as typeof user & { bio?: string | null };

  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email,
    phone: user.phone ?? null,
    bio: extended.bio ?? null,
    image: user.image ?? null,
    role,
    plan: sub?.plan ?? null,
  };
}

export async function getSubscriptionInfo(): Promise<SubscriptionInfo> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { plan: null, status: null, nextPaymentDate: null, subscriptionCode: null };
  }

  const sub = await prisma.subscription.findFirst({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  if (!sub) {
    return { plan: "FREE", status: null, nextPaymentDate: null, subscriptionCode: null };
  }

  const subCode = sub.paystackSubscriptionId ?? null;
  let nextPaymentDate: string | null = sub.currentPeriodEnd
    ? sub.currentPeriodEnd.toISOString()
    : null;

  if (subCode) {
    try {
      const { fetchSubscription } = await import("@/lib/paystack");
      const remote = await fetchSubscription(subCode);
      if (remote.next_payment_date) {
        nextPaymentDate = remote.next_payment_date;
      }
    } catch {
      // Keep DB currentPeriodEnd if Paystack lookup fails or subscription is inactive
    }
  }

  return {
    plan: sub.plan,
    status: sub.status,
    nextPaymentDate,
    subscriptionCode: subCode,
  };
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateProfile(data: {
  name: string;
  phone?: string;
  bio?: string;
  image?: string;
}): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  if (!data.name.trim()) return { ok: false, error: "Name is required." };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name.trim(),
        phone: data.phone?.trim() || null,
        ...(data.bio !== undefined ? { bio: data.bio.trim() || null } : {}),
        ...(data.image !== undefined ? { image: data.image || null } : {}),
      } as Record<string, unknown>,
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/subscription");
    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch (err) {
    console.error("[updateProfile]", err);
    return { ok: false, error: "Failed to save profile." };
  }
}

export async function changePassword(data: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  if (data.newPassword !== data.confirmPassword)
    return { ok: false, error: "Passwords do not match." };
  if (data.newPassword.length < 8)
    return { ok: false, error: "Password must be at least 8 characters." };

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  try {
    await auth.api.changePassword({
      headers: await headers(),
      body: {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: false,
      },
    });
    return { ok: true };
  } catch (err: unknown) {
    console.error("[changePassword]", err);
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("invalid") || msg.toLowerCase().includes("incorrect"))
      return { ok: false, error: "Current password is incorrect." };
    return { ok: false, error: "Failed to change password." };
  }
}

export async function cancelSubscription(): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const sub = await prisma.subscription.findFirst({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  const subCode = sub?.paystackSubscriptionId ?? null;
  const emailToken = (sub as { emailToken?: string | null; paystackEmailToken?: string | null } | null)
    ?.emailToken
    ?? (sub as { paystackEmailToken?: string | null } | null)?.paystackEmailToken
    ?? null;

  if (!sub || !subCode || !emailToken) {
    return { ok: false, error: "No active subscription found." };
  }

  try {
    const { disableSubscription } = await import("@/lib/paystack");
    await disableSubscription(subCode, emailToken);

    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: "CANCELLED" },
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/subscription");
    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch (err) {
    console.error("[cancelSubscription]", err);
    return { ok: false, error: "Failed to cancel subscription. Please contact support." };
  }
}
