import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SubscriptionCard } from "./_components/SubscriptionCard";
import { PlanCards } from "./_components/PlanCards";
import { BillingHistory } from "./_components/BillingHistory";
import { Metadata } from "next";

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

  const isActive =
    subscription?.status === "ACTIVE" || subscription?.status === "TRIALING";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 bg-[#0F0F0F] min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-serif text-[#F0EDE6]">Subscription</h1>
        <p className="text-[#8A8680] text-sm mt-1">
          Manage your plan, billing details, and payment history
        </p>
      </div>

      {/* Current Subscription */}
      <SubscriptionCard subscription={subscription} userId={userId} />

      {/* Plan Selection (if not active) */}
      {!isActive && (
        <div className="space-y-6 pt-4">
          <div className="border-t border-white/5 pt-8" />
          <PlanCards
            defaultPlan={plan}
            email={session.user.email}
            userId={userId}
          />
        </div>
      )}

      {/* Billing History */}
      <div className="pt-4">
        <BillingHistory userId={userId} />
      </div>
    </div>
  );
}

