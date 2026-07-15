import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addDays } from "date-fns";
import { FEATURED_DURATION_DAYS } from "@/lib/featured-config";

// This route handles the browser redirect after Paystack payment.
// All DB writes (featuredUntil, subscription upsert) are handled by
// the webhook at /api/paystack/webhook which fires reliably server-to-server.
// We verify here too as a belt-and-suspenders fallback.

const APP = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

async function verifyPaystackTransaction(reference: string) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not set.");

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? `Paystack ${res.status}`);
  }

  const json = (await res.json()) as {
    data: {
      status: string;
      amount: number;
      metadata: Record<string, unknown>;
    };
  };
  return json.data;
}

async function applyFeaturedFallback(
  reference: string,
  txn: { metadata?: Record<string, unknown>; amount: number },
) {
  try {
    const pendingPayment = await prisma.payment.findFirst({
      where: { reference, type: "featured", status: "pending" },
    });

    if (pendingPayment) {
      await prisma.payment.update({
        where: { id: pendingPayment.id },
        data: {
          status: "success",
          amount: txn.amount / 100,
        },
      });
    }

    const listingId =
      typeof txn.metadata?.listing_id === "string"
        ? txn.metadata.listing_id
        : (pendingPayment?.listingId ?? undefined);

    if (!listingId) return;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: { featuredUntil: true },
    });
    const now = new Date();
    const base =
      listing?.featuredUntil && listing.featuredUntil > now
        ? listing.featuredUntil
        : now;

    await prisma.listing.update({
      where: { id: listingId },
      data: { featuredUntil: addDays(base, FEATURED_DURATION_DAYS) },
    });
  } catch (err) {
    console.error(
      "[paystack/callback] Failed to apply featured listing fallback:",
      err,
    );
  }
}

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");

  if (!reference) {
    return NextResponse.redirect(`${APP}/dashboard/listings?payment=cancelled`);
  }

  try {
    const txn = await verifyPaystackTransaction(reference);
    const paymentType = txn.metadata?.payment_type as string | undefined;

    if (txn.status !== "success") {
      return NextResponse.redirect(`${APP}/dashboard/listings?payment=failed`);
    }

    // Route back to the right page based on payment type
    if (paymentType === "featured") {
      await applyFeaturedFallback(reference, txn);
      return NextResponse.redirect(
        `${APP}/dashboard/listings?payment=success&type=featured`,
      );
    }

    if (paymentType === "subscription") {
      return NextResponse.redirect(
        `${APP}/dashboard?payment=success&type=subscription`,
      );
    }

    return NextResponse.redirect(`${APP}/dashboard?payment=success`);
  } catch (err) {
    console.error("[paystack/callback]", err);
    return NextResponse.redirect(`${APP}/dashboard/listings?payment=error`);
  }
}
