import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/paystack";
import { addDays } from "date-fns";
import { FEATURED_DURATION_DAYS } from "@/lib/featured-config";

export const runtime = "nodejs";

// ─── Paystack payload types ───────────────────────────────────────────────────
interface PaystackChargeData {
  reference: string;
  status: string;
  amount: number;
  customer: { email: string; customer_code: string };
  metadata: {
    payment_type?: "subscription" | "featured";
    plan?: string;
    user_id?: string;
    listing_id?: string;
  };
  plan_object?: { plan_code: string };
  subscription_code?: string;
}

interface PaystackSubscriptionData {
  subscription_code: string;
  status: string;
  email_token: string;
  next_payment_date: string;
  customer: { customer_code: string; email: string };
  plan: { plan_code: string; name: string };
}

interface PaystackEvent {
  event: string;
  data: PaystackChargeData | PaystackSubscriptionData;
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn("[Paystack Webhook] Invalid signature");
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ message: "Bad JSON" }, { status: 400 });
  }

  console.log(`[Paystack Webhook] ${event.event}`);

  try {
    switch (event.event) {
      case "charge.success":
        await handleChargeSuccess(event.data as PaystackChargeData);
        break;
      case "subscription.create":
        await handleSubscriptionCreate(event.data as PaystackSubscriptionData);
        break;
      case "subscription.disable":
        await handleSubscriptionDisable(event.data as PaystackSubscriptionData);
        break;
      case "invoice.payment_failed":
        await handleInvoiceFailed(event.data as PaystackSubscriptionData);
        break;
      case "invoice.update":
        await handleInvoiceUpdate(event.data as PaystackSubscriptionData);
        break;
      default:
        console.log(`[Paystack Webhook] Unhandled: ${event.event}`);
    }
  } catch (err) {
    // Always 200 so Paystack doesn't retry — error is logged internally
    console.error(`[Paystack Webhook] Error in ${event.event}:`, err);
  }

  return NextResponse.json({ received: true });
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

async function handleChargeSuccess(data: PaystackChargeData) {
  const { metadata, reference, amount, customer } = data;

  const payment = await prisma.payment.findFirst({ where: { reference } });
  if (!payment) {
    console.warn(`[Webhook] Payment not found for reference ${reference}`);
    return;
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: "success",
      amount: amount / 100,
      paystackCustomerId: customer.customer_code,
    },
  });

  const listingId =
    typeof metadata?.listing_id === "string"
      ? metadata.listing_id
      : (payment.listingId ?? null);

  if (metadata?.payment_type === "featured" && listingId) {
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
    console.log(
      `[Webhook] Featured listing ${listingId} until ${addDays(base, FEATURED_DURATION_DAYS).toISOString()}`,
    );
  }
}

async function handleSubscriptionCreate(data: PaystackSubscriptionData) {
  const { subscription_code, customer, plan, next_payment_date } = data;

  const user = await prisma.user.findFirst({
    where: { email: customer.email },
  });
  if (!user) {
    console.error(`[Webhook] No user for email: ${customer.email}`);
    return;
  }

  const planEnum = resolvePlan(plan.plan_code);

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: planEnum,
      status: "ACTIVE",
      paystackCustomerId: customer.customer_code,
      paystackSubscriptionId: subscription_code,
      currentPeriodEnd: new Date(next_payment_date),
    },
    update: {
      plan: planEnum,
      status: "ACTIVE",
      paystackCustomerId: customer.customer_code,
      paystackSubscriptionId: subscription_code,
      currentPeriodEnd: new Date(next_payment_date),
    },
  });

  console.log(
    `[Webhook] Subscription created: ${customer.email} → ${planEnum}`,
  );

  // If this subscription corresponds to the "featured listing" plan, try to
  // locate the pending featured payment for this user and mark the listing
  // as featured. This handles Paystack plan-based featured transactions
  // which emit `subscription.create` instead of `charge.success`.
  try {
    if (plan.plan_code === process.env.PAYSTACK_FEATURED_PLAN_CODE) {
      const pending = await prisma.payment.findFirst({
        where: { userId: user.id, type: "featured", status: "pending" },
        orderBy: { createdAt: "desc" },
      });
      if (pending && pending.listingId) {
        const listing = await prisma.listing.findUnique({
          where: { id: pending.listingId },
          select: { featuredUntil: true },
        });
        const now = new Date();
        const base =
          listing?.featuredUntil && listing.featuredUntil > now
            ? listing.featuredUntil
            : now;

        await prisma.listing.update({
          where: { id: pending.listingId },
          data: { featuredUntil: addDays(base, FEATURED_DURATION_DAYS) },
        });
        await prisma.payment.update({
          where: { id: pending.id },
          data: { status: "success" },
        });
        console.log(
          `[Webhook] Featured listing ${pending.listingId} until ${addDays(base, FEATURED_DURATION_DAYS).toISOString()} (via subscription.create)`,
        );
      }
    }
  } catch (err) {
    console.error(
      "[Webhook] Error handling featured-plan subscription.create:",
      err,
    );
  }
}

async function handleSubscriptionDisable(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: { status: "CANCELLED" },
  });
  console.log(`[Webhook] Subscription disabled: ${data.subscription_code}`);
}

async function handleInvoiceFailed(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: { status: "PAST_DUE" },
  });
  console.log(`[Webhook] Invoice failed: ${data.subscription_code}`);
}

async function handleInvoiceUpdate(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: {
      status: data.status === "active" ? "ACTIVE" : "PAST_DUE",
      currentPeriodEnd: new Date(data.next_payment_date),
    },
  });
  console.log(
    `[Webhook] Invoice updated: ${data.subscription_code} → ${data.status}`,
  );
}

// ─── Helper ───────────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolvePlan(planCode: string): any {
  if (planCode === process.env.PAYSTACK_STARTER_PLAN_CODE) return "STARTER";
  if (planCode === process.env.PAYSTACK_PRO_PLAN_CODE) return "PRO";
  return "STARTER";
}
