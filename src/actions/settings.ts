"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProfileData = {
  id:    string;
  name:  string;
  email: string;
  phone: string | null;
  bio:   string | null;
  image: string | null;
  role:  string;
  plan:  string | null;
};

export type SubscriptionInfo = {
  plan:              string | null;
  status:            string | null;
  nextPaymentDate:   string | null;
  subscriptionCode:  string | null;
};

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getProfile(): Promise<ProfileData | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: { id: true, name: true, email: true, phone: true, image: true },
  });
  if (!user) return null;

  const role = (session.user as { role?: string }).role ?? "USER";

  // bio and plan might not be in your schema yet — safe cast
  const extended = user as typeof user & { bio?: string | null; plan?: string | null };

  return {
    id:    user.id,
    name:  user.name  ?? "",
    email: user.email,
    phone: user.phone ?? null,
    bio:   extended.bio  ?? null,
    image: user.image ?? null,
    role,
    plan:  extended.plan ?? null,
  };
}

export async function getSubscriptionInfo(): Promise<SubscriptionInfo> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { plan: null, status: null, nextPaymentDate: null, subscriptionCode: null };

  const user = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: { id: true },
  });
  if (!user) return { plan: null, status: null, nextPaymentDate: null, subscriptionCode: null };

  // These fields may not exist in your schema yet — safe cast
  const ext = user as Record<string, unknown>;
  const subCode = (ext.subscriptionCode as string | null) ?? null;
  const plan    = (ext.plan            as string | null) ?? null;
  const status  = (ext.subscriptionStatus as string | null) ?? null;

  let nextPaymentDate: string | null = null;
  if (subCode) {
    try {
      const { fetchSubscription } = await import("@/lib/paystack");
      const sub = await fetchSubscription(subCode);
      nextPaymentDate = sub.next_payment_date ?? null;
    } catch {
      // subscription may have been cancelled or code stale
    }
  }

  return { plan, status, nextPaymentDate, subscriptionCode: subCode };
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateProfile(data: {
  name:   string;
  phone?: string;
  bio?:   string;
  image?: string;
}): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  if (!data.name.trim()) return { ok: false, error: "Name is required." };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data:  {
        name:  data.name.trim(),
        phone: data.phone?.trim() || null,
        // bio and image are optional schema additions — safe update
        ...( data.bio   !== undefined ? { bio:   data.bio.trim() || null  } : {} ),
        ...( data.image !== undefined ? { image: data.image      || null  } : {} ),
      } as Record<string, unknown>,
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch (err) {
    console.error("[updateProfile]", err);
    return { ok: false, error: "Failed to save profile." };
  }
}

export async function changePassword(data: {
  currentPassword: string;
  newPassword:     string;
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
        newPassword:     data.newPassword,
        revokeOtherSessions: false,
      },
    });
    return { ok: true };
  } catch (err: unknown) {
    console.error("[changePassword]", err);
    const msg = err instanceof Error ? err.message : String(err);
    // better-auth error messages can be verbose — clean up
    if (msg.toLowerCase().includes("invalid") || msg.toLowerCase().includes("incorrect"))
      return { ok: false, error: "Current password is incorrect." };
    return { ok: false, error: "Failed to change password." };
  }
}

export async function cancelSubscription(): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const user = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: { id: true },
  });
  if (!user) return { ok: false, error: "User not found." };

  const ext = user as Record<string, unknown>;
  const subCode   = ext.subscriptionCode   as string | null;
  const emailToken = ext.subscriptionToken as string | null;

  if (!subCode || !emailToken)
    return { ok: false, error: "No active subscription found." };

  try {
    const { disableSubscription } = await import("@/lib/paystack");
    await disableSubscription(subCode, emailToken);

    await prisma.user.update({
      where: { id: session.user.id },
      data:  {
        subscriptionStatus: "CANCELLED",
      } as Record<string, unknown>,
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch (err) {
    console.error("[cancelSubscription]", err);
    return { ok: false, error: "Failed to cancel subscription. Please contact support." };
  }
}

