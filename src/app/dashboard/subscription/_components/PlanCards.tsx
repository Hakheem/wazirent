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
    name: "Starter",
    description: "For individual landlords managing a few properties.",
    price: 3600,
    icon: Building2,
    badge: null,
    features: [
      "Up to 5 active listings",
      "Basic analytics dashboard",
      "Tenant enquiry inbox",
      "Photo uploads (10 per listing)",
      "Email support within 24h",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For agents and serious property managers.",
    price: 4860,
    icon: Zap,
    badge: "Most Popular",
    features: [
      "Unlimited active listings",
      "Advanced analytics & insights",
      "Priority enquiry inbox",
      "Photo uploads (30 per listing)",
      "Priority 24/7 chat support",
      "Verified agent badge",
      "Featured listing discounts (20%)",
    ],
  },
];

interface Props {
  defaultPlan?: string;
  email: string;
  userId: string;
}

export function PlanCards({ defaultPlan, email, userId }: Props) {
  const [selected, setSelected] = useState(defaultPlan ?? "pro");
  const [loading, setLoading] = useState(false);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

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

  return (
    <div className="space-y-6">
      <div className="text-center sm:text-left">
        <h2 className="text-xl font-serif" style={{ color: "#F0EDE6" }}>Choose your plan</h2>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>
          Select a plan and complete secure payment via Paystack
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selected === plan.id;
          const isHovered = hoveredPlan === plan.id;

          return (
            <button
              key={plan.id}
              onClick={() => setSelected(plan.id)}
              onMouseEnter={() => setHoveredPlan(plan.id)}
              onMouseLeave={() => setHoveredPlan(null)}
              className={cn(
                "text-left rounded-xl border-2 p-6 transition-all duration-300 focus:outline-none w-full h-full flex flex-col bg-[#141414]",
                isSelected
                  ? "border-[#C9A84C] bg-[#C9A84C]/5"
                  : "border-white/5 hover:border-[#C9A84C]/30 hover:bg-white/[0.02]"
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300",
                  isSelected || isHovered
                    ? "bg-[#C9A84C] text-[#0F0F0F]"
                    : "bg-white/5 text-[#8A8680]"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-2">
                  {plan.badge && (
                    <Badge className="bg-[#C9A84C] text-[#0F0F0F] text-[10px] px-2 py-0.5 border-0">
                      {plan.badge}
                    </Badge>
                  )}
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    isSelected
                      ? "border-[#C9A84C]"
                      : "border-white/20"
                  )}>
                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#C9A84C]" />}
                  </div>
                </div>
              </div>

              <div className="mb-2">
                <span className="font-serif text-xl" style={{ color: "#F0EDE6" }}>{plan.name}</span>
                <span className="text-xs block sm:inline sm:ml-2" style={{ color: "#8A8680" }}>
                  {plan.description}
                </span>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-serif" style={{ color: "#F0EDE6" }}>
                  KES {plan.price.toLocaleString()}
                </span>
                <span className="text-sm ml-2" style={{ color: "#8A8680" }}>/month</span>
              </div>

              <ul className="space-y-2.5 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className={cn(
                      "w-4 h-4 shrink-0 mt-0.5 transition-colors",
                      isSelected || isHovered ? "text-[#C9A84C]" : "text-[#5A5750]"
                    )} />
                    <span className={cn(
                      "transition-colors",
                      isSelected || isHovered ? "text-[#F0EDE6]" : "text-[#8A8680]"
                    )}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
        <Button
          onClick={handleSubscribe}
          disabled={loading}
          size="lg"
          className="w-full sm:w-auto bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F] font-semibold px-8"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Redirecting to Paystack...
            </>
          ) : (
            `Subscribe to ${selectedPlan?.name ?? "Plan"}`
          )}
        </Button>
        <br />
        <p className="text-[10px]" style={{ color: "#5A5750" }}>
          Secure payment processed by Paystack. No hidden fees.
        </p>
      </div>
    </div>
  );
}

