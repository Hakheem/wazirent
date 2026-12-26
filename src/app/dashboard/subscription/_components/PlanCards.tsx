"use client";

import { useState } from "react";
import { Check, Loader2, Zap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { initializeSubscription } from "@/actions/subscription";
import { toast } from "sonner";

const PLANS = [
  {
    id: "starter",
    planKey: "STARTER",
    name: "Starter",
    description: "For individual landlords managing a few properties.",
    price: 3600,
    icon: Building2,
    badge: null,
     features: [
      "Up to 15 active listings",
      "Basic property analytics",
      "Tenant enquiry management",
      "Standard listing visibility",
      "Email support (24h response)",
      "Photo uploads",
      "Basic insights dashboard",
    ],
  },
  {
    id: "pro",
    planKey: "PRO",
    name: "Pro",
    description: "For agents and serious property managers.",
    price: 4860,
    icon: Zap, 
    badge: "Most Popular",
   features: [
      "Up to 40 active listings",
      "Advanced analytics & insights",
      "Priority listing placement",
      "Priority 24/7 chat support",
      "HD Photo uploads",
      "Featured listing add-on access",
      "Verified landlord badge",
      "CSV export of enquiries",
    ],
  },
];

interface Props {
  defaultPlan?: string;
  currentPlan?: string | null;
  email: string;
  userId: string;
}

export function PlanCards({ defaultPlan, currentPlan, email, userId }: Props) {
  const normalizedCurrent = currentPlan?.toUpperCase();
  const initialPlan =
    defaultPlan?.toLowerCase() ??
    (normalizedCurrent === "STARTER" || normalizedCurrent === "PRO"
      ? normalizedCurrent.toLowerCase()
      : "pro");

  const [selected, setSelected] = useState(initialPlan);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const res = await initializeSubscription({ plan: selected, email, userId });
      if (res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
      } else {
        toast.error(res.error ?? "Could not start checkout. Please try again.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectedPlan = PLANS.find((p) => p.id === selected);
  const isCurrentSelected = selectedPlan?.planKey === normalizedCurrent;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-normal text-ink">
            {normalizedCurrent && normalizedCurrent !== "FREE"
              ? "Change or renew plan"
              : "Choose your plan"}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Select a plan and complete secure payment via Paystack.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selected === plan.id;
          const isCurrent = normalizedCurrent === plan.planKey;

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelected(plan.id)}
              className={cn(
                "flex h-full w-full cursor-pointer flex-col rounded-2xl border p-6 text-left transition-all focus:outline-none",
                isSelected
                  ? "border-gold-ink bg-gold-soft/50 shadow-card"
                  : "border-line bg-surface hover:border-gold-line",
              )}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors",
                    isSelected
                      ? "border-gold-ink bg-gold text-ink"
                      : "border-line bg-paper text-ink-muted",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isCurrent && (
                    <Badge
                      variant="outline"
                      className="border-emerald-600/25 bg-emerald-600/10 text-[10px] text-emerald-700"
                    >
                      Current Plan
                    </Badge>
                  )}
                  {plan.badge && (
                    <Badge className="border-0 bg-gold text-[10px] font-semibold text-ink">
                      {plan.badge}
                    </Badge>
                  )}
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border-2",
                      isSelected ? "border-gold-ink" : "border-line",
                    )}
                  >
                    {isSelected && <span className="h-2.5 w-2.5 rounded-full bg-gold-ink" />}
                  </span>
                </div>
              </div>

              <div className="mb-2">
                <span className="font-serif text-xl text-ink">{plan.name}</span>
                <span className="mt-0.5 block text-xs text-ink-muted sm:ml-2 sm:inline">
                  {plan.description}
                </span>
              </div>

              <div className="mb-4">
                <span className="font-serif text-3xl text-ink">
                  KES {plan.price.toLocaleString("en-KE")}
                </span>
                <span className="ml-2 text-sm text-ink-muted">/month</span>
              </div>

              <ul className="flex-1 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        isSelected ? "text-gold-ink" : "text-ink-muted",
                      )}
                    />
                    <span className={isSelected ? "text-ink" : "text-ink-muted"}>{f}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-start gap-3 pt-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          onClick={handleSubscribe}
          disabled={loading}
          size="lg"
          className="w-full bg-gold px-8 font-semibold text-ink hover:bg-gold-light sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting to Paystack...
            </>
          ) : isCurrentSelected ? (
            `Renew ${selectedPlan?.name ?? "Plan"}`
          ) : (
            `Pay for ${selectedPlan?.name ?? "Plan"}`
          )}
        </Button>
        <p className="text-xs text-ink-muted">
          Secure payment processed by Paystack. No hidden fees.
        </p>
      </div>
    </div>
  );
}

