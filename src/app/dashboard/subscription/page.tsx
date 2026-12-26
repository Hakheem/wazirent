import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SubscriptionCard } from "./_components/SubscriptionCard";
import { PlanCards } from "./_components/PlanCards";
import { BillingHistory } from "./_components/BillingHistory";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Subscriptions | Dashboard | WaziRent",
  description: "Manage your subscription plan and billing details",
};

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { plan } = await searchParams;
  const userId = session.user.id;

  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  const subKey = subscription
    ? `${subscription.id}-${subscription.plan}-${subscription.status}-${subscription.currentPeriodEnd?.toISOString() ?? ""}-${subscription.trialEndsAt?.toISOString() ?? ""}`
    : "none";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="font-serif text-3xl font-normal text-ink">Subscription</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your plan, upgrade or renew via Paystack, and review billing history
          </p>
        </div>

        <SubscriptionCard
          key={subKey}
          subscription={subscription}
          userId={userId}
        />

        <div className="border-t border-line pt-8">
          <PlanCards
            defaultPlan={plan}
            currentPlan={subscription?.plan}
            email={session.user.email}
            userId={userId}
          />
        </div>

        <div className="border-t border-line pt-8">
          <BillingHistory userId={userId} />
        </div>
      </div>
    </div>
  );
}

