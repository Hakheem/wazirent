import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/paystack";
import { addDays } from "date-fns";
import { FEATURED_DURATION_DAYS } from "@/lib/featured-config";

export const runtime = "nodejs";

type SubscriptionPlan = "FREE" | "STARTER" | "PRO";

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

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ message: "Bad JSON" }, { status: 400 });
  }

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
        break;
    }
  } catch {
    // Always 200 so Paystack doesn't retry endlessly on transient DB issues.
  }

  return NextResponse.json({ received: true });
}

async function handleChargeSuccess(data: PaystackChargeData) {
  const { metadata, reference, amount, customer } = data;

  const payment = await prisma.payment.findFirst({ where: { reference } });
  if (!payment) return;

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
  }
}

async function handleSubscriptionCreate(data: PaystackSubscriptionData) {
  const { subscription_code, customer, plan, next_payment_date } = data;

  const user = await prisma.user.findFirst({
    where: { email: customer.email },
  });
  if (!user) return;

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

  if (plan.plan_code === process.env.PAYSTACK_FEATURED_PLAN_CODE) {
    const pending = await prisma.payment.findFirst({
      where: { userId: user.id, type: "featured", status: "pending" },
      orderBy: { createdAt: "desc" },
    });
    if (pending?.listingId) {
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
    }
  }
}

async function handleSubscriptionDisable(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: { status: "CANCELLED" },
  });
}

async function handleInvoiceFailed(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: { status: "PAST_DUE" },
  });
}

async function handleInvoiceUpdate(data: PaystackSubscriptionData) {
  await prisma.subscription.updateMany({
    where: { paystackSubscriptionId: data.subscription_code },
    data: {
      status: data.status === "active" ? "ACTIVE" : "PAST_DUE",
      currentPeriodEnd: new Date(data.next_payment_date),
    },
  });
}

function resolvePlan(planCode: string): SubscriptionPlan {
  if (planCode === process.env.PAYSTACK_STARTER_PLAN_CODE) return "STARTER";
  if (planCode === process.env.PAYSTACK_PRO_PLAN_CODE) return "PRO";
  return "STARTER";
}

