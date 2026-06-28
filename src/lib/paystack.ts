const PAYSTACK_BASE = "https://api.paystack.co";
const secret = process.env.PAYSTACK_SECRET_KEY!;

function headers() {
  return {
    Authorization: `Bearer ${secret}`,
    "Content-Type": "application/json",
  };
}

async function paystackFetch<T>(
  path: string,
  options?: RequestInit
): Promise<{ status: boolean; message: string; data: T }> {
  const res = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...options,
    headers: { ...headers(), ...(options?.headers ?? {}) },
  });
  if (!res.ok) { 
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? `Paystack error ${res.status}`);
  }
  return res.json();
}

// ─── Plan codes from env ─────────────────────────────────────────────────────
export const PLAN_CODES: Record<string, string> = {
  STARTER: process.env.PAYSTACK_STARTER_PLAN_CODE!,
  PRO: process.env.PAYSTACK_PRO_PLAN_CODE!,
};

export const FEATURED_AMOUNT = 12500; // KES 125 in kobo (Paystack uses smallest currency unit)

// ─── Initialize a subscription transaction ──────────────────────────────────
export async function initializeSubscriptionTransaction({
  email,
  plan,
  metadata,
  callbackUrl,
}: {
  email: string;
  plan: "STARTER" | "PRO";
  metadata: Record<string, unknown>;
  callbackUrl: string;
}) {
  const planCode = PLAN_CODES[plan];
  if (!planCode) throw new Error(`Unknown plan: ${plan}`);

  const body = {
    email,
    plan: planCode,
    // amount is ignored by Paystack when a plan is set but required in the body
    amount: 0,
    callback_url: callbackUrl,
    metadata: { ...metadata, payment_type: "subscription", plan },
    channels: ["card"],
  };

  const res = await paystackFetch<{ authorization_url: string; access_code: string; reference: string }>(
    "/transaction/initialize",
    { method: "POST", body: JSON.stringify(body) }
  );
  return res.data;
}

// ─── Initialize a featured listing transaction ───────────────────────────────
export async function initializeFeaturedTransaction({
  email,
  listingId,
  userId,
  callbackUrl,
}: {
  email: string;
  listingId: string;
  userId: string;
  callbackUrl: string;
}) {
  const planCode = process.env.PAYSTACK_FEATURED_PLAN_CODE;
  const body: Record<string, any> = {
    email,
    callback_url: callbackUrl,
    metadata: {
      payment_type: "featured",
      listing_id: listingId,
      user_id: userId,
    },
    channels: ["card"],
  };

  if (planCode) {
    body.plan = planCode;
    body.amount = 0;
  } else {
    body.amount = FEATURED_AMOUNT;
  }

  const res = await paystackFetch<{ authorization_url: string; access_code: string; reference: string }>(
    "/transaction/initialize",
    { method: "POST", body: JSON.stringify(body) }
  );
  return res.data;
}

// ─── Verify a transaction ────────────────────────────────────────────────────
export async function verifyTransaction(reference: string) {
  const res = await paystackFetch<{
    id: number;
    status: string;
    reference: string;
    amount: number;
    customer: { email: string; customer_code: string };
    plan_object?: { plan_code: string; name: string };
    subscription?: { subscription_code: string; email_token: string };
    metadata: Record<string, unknown>;
  }>(`/transaction/verify/${reference}`);
  return res.data;
}

// ─── Cancel / disable a subscription ────────────────────────────────────────
export async function disableSubscription(subscriptionCode: string, emailToken: string) {
  const res = await paystackFetch<{ message: string }>(
    "/subscription/disable",
    {
      method: "POST",
      body: JSON.stringify({ code: subscriptionCode, token: emailToken }),
    }
  );
  return res;
}

// ─── Fetch a subscription ────────────────────────────────────────────────────
export async function fetchSubscription(subscriptionCode: string) {
  const res = await paystackFetch<{
    status: string;
    next_payment_date: string;
    email_token: string;
    customer: { email: string };
    plan: { plan_code: string };
  }>(`/subscription/${subscriptionCode}`);
  return res.data;
}

// ─── Webhook signature verification ─────────────────────────────────────────
export function verifyWebhookSignature(body: string, signature: string): boolean {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const crypto = require("crypto");
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");
  return hash === signature;
}

