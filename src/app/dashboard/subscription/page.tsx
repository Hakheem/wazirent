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

  const now = new Date();
  const trialExpired =
    subscription?.status === "TRIALING" &&
    subscription?.trialEndsAt &&
    new Date(subscription.trialEndsAt) <= now;

  const trialActive =
    subscription?.status === "TRIALING" &&
    subscription?.trialEndsAt &&
    new Date(subscription.trialEndsAt) > now;

  const isActive = subscription?.status === "ACTIVE" || trialActive;

  return (
    <div style={{
      maxWidth: "1280px",
      marginLeft: "auto",
      marginRight: "auto",
      paddingLeft: "1rem",
      paddingRight: "1rem",
      paddingTop: "2rem",
      paddingBottom: "2rem",
      display: "flex",
      flexDirection: "column",
      gap: "2rem",
      backgroundColor: "#0F0F0F",
      minHeight: "100vh"
    }}>
      {/* Header */}
      <div>
        <h1 style={{
          fontSize: "1.5rem",
          fontWeight: "400",
          fontFamily: "serif",
          color: "#F0EDE6"
        }}>
          Subscription
        </h1>
        <p style={{
          color: "#8A8680",
          fontSize: "0.875rem",
          marginTop: "0.25rem"
        }}>
          Manage your plan, billing details, and payment history
        </p>
      </div>

      {/* Current Subscription */}
      <SubscriptionCard subscription={subscription} userId={userId} />

      {/* Plan Selection (if not active) */}
      {!isActive && (
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
          paddingTop: "1rem"
        }}>
          <div style={{
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "rgba(255, 255, 255, 0.05)",
            paddingTop: "2rem"
          }} />
          <PlanCards
            defaultPlan={plan}
            email={session.user.email}
            userId={userId}
          />
        </div>
      )}

      {/* Billing History */}
      <div style={{
        paddingTop: "1rem"
      }}>
        <BillingHistory userId={userId} />
      </div>
    </div>
  );
}

