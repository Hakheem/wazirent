import { NextRequest, NextResponse } from "next/server";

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
      cache:   "no-store",
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(err.message ?? `Paystack ${res.status}`);
  }

  const json = await res.json() as {
    data: {
      status:   string;
      metadata: Record<string, unknown>;
    };
  };
  return json.data;
}

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");

  if (!reference) {
    return NextResponse.redirect(`${APP}/dashboard/listings?payment=cancelled`);
  }

  try {
    const txn         = await verifyPaystackTransaction(reference);
    const paymentType = txn.metadata?.payment_type as string | undefined;

    if (txn.status !== "success") {
      return NextResponse.redirect(`${APP}/dashboard/listings?payment=failed`);
    }

    // Route back to the right page based on payment type
    if (paymentType === "featured") {
      return NextResponse.redirect(
        `${APP}/dashboard/listings?payment=success&type=featured`
      );
    }

    if (paymentType === "subscription") {
      return NextResponse.redirect(
        `${APP}/dashboard?payment=success&type=subscription`
      );
    }

    return NextResponse.redirect(`${APP}/dashboard?payment=success`);
  } catch (err) {
    console.error("[paystack/callback]", err);
    return NextResponse.redirect(`${APP}/dashboard/listings?payment=error`);
  }
}