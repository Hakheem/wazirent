"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Loader2, AlertCircle, CheckCircle2, XCircle, Calendar, CreditCard } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cancelSubscription } from "@/actions/subscription";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Subscription = {
  id: string;
  plan: string;
  status: string;
  trialEndsAt: Date | null;
  currentPeriodEnd: Date | null;
  paystackCustomerId: string | null;
  paystackSubscriptionId: string | null;
};

const PLAN_LABELS: Record<string, string> = {
  FREE: "Free Trial",
  STARTER: "Starter",
  PRO: "Pro",
};

const STATUS_CONFIG: Record<string, {
  label: string;
  icon: typeof CheckCircle2;
  color: string;
  badge: "default" | "secondary" | "destructive";
  bgColor: string;
}> = {
  ACTIVE: {
    label: "Active",
    icon: CheckCircle2,
    color: "text-amber-500",
    badge: "default",
    bgColor: "bg-green-500/10 border-green-500/20"
  },
  TRIALING: {
    label: "Trial",
    icon: CheckCircle2,
    color: "text-blue-500",
    badge: "secondary",
    bgColor: "bg-blue-500/10 border-blue-500/20"
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-500",
    badge: "destructive",
    bgColor: "bg-red-500/10 border-red-500/20"
  },
  PAST_DUE: {
    label: "Past Due",
    icon: AlertCircle,
    color: "text-yellow-600",
    badge: "secondary",
    bgColor: "bg-yellow-500/10 border-yellow-500/20"
  },
};

interface Props {
  subscription: Subscription | null;
  userId: string;
}

export function SubscriptionCard({ subscription, userId }: Props) {
  const [loading, setLoading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const handleCancel = async () => {
    if (!subscription?.paystackSubscriptionId) return;
    setLoading(true);
    try {
      const res = await cancelSubscription(subscription.paystackSubscriptionId);
      if (res.success) {
        toast.success("Subscription cancelled. Access remains until period end.");
        setCancelDialogOpen(false);
      } else {
        toast.error(res.error ?? "Failed to cancel. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!subscription) {
    return (
      <Card className="border-white/5 bg-[#141414]">
        <CardHeader>
          <CardTitle style={{ color: "#F0EDE6" }}>No active subscription</CardTitle>
          <CardDescription style={{ color: "#8A8680" }}>
            Choose a plan below to start listing your properties and access premium features.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const trialExpired =
    subscription.status === "TRIALING" &&
    subscription.trialEndsAt &&
    new Date(subscription.trialEndsAt) <= new Date();

  const statusCfg =
    trialExpired
      ? {
        label: "Trial expired",
        icon: AlertCircle,
        color: "text-yellow-500",
        badge: "destructive" as const,
        bgColor: "bg-yellow-500/10 border-yellow-500/20",
      }
      : STATUS_CONFIG[subscription.status] ?? STATUS_CONFIG.PAST_DUE;
  const StatusIcon = statusCfg.icon;
  const canCancel =
    subscription.status === "ACTIVE" ||
    (subscription.status === "TRIALING" && !trialExpired);

  return (
    <Card className="border-white/5 wr-bg-card overflow-hidden">
      <div className={cn("h-1 w-full", statusCfg.bgColor)} />
      <CardHeader className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <CardTitle className="text-xl font-serif" style={{ color: "#F0EDE6" }}>
              {PLAN_LABELS[subscription.plan] ?? subscription.plan} Plan
            </CardTitle>
            <Badge
              variant="outline"
              className={cn(
                "text-[11px] px-2 py-0.5 border",
                statusCfg.bgColor,
                statusCfg.color
              )}
            >
              <StatusIcon className="w-3 h-3 mr-1 inline" />
              {statusCfg.label}
            </Badge>
          </div>

          <CardDescription style={{ color: "#8A8680" }} className="flex items-start gap-1.5">
            <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {subscription.status === "ACTIVE" &&
                `Renews on ${subscription.currentPeriodEnd ? format(new Date(subscription.currentPeriodEnd), "PPP") : "—"}`}
              {subscription.status === "TRIALING" && !trialExpired &&
                `Trial ends ${subscription.trialEndsAt ? format(new Date(subscription.trialEndsAt), "PPP") : "—"}`}
              {trialExpired &&
                `Trial expired on ${subscription.trialEndsAt ? format(new Date(subscription.trialEndsAt), "PPP") : "—"}. Please choose a plan to continue.`}
              {subscription.status === "CANCELLED" &&
                `Access until ${subscription.currentPeriodEnd ? format(new Date(subscription.currentPeriodEnd), "PPP") : "—"}`}
              {subscription.status === "PAST_DUE" &&
                "Payment failed — please update your payment method to continue."}
            </span>
          </CardDescription>
        </div>

        {canCancel && (
          <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={loading}
                className="border-white/10 hover:border-[#C9A84C]/30"
                style={{ color: "#8A8680" }}
                onMouseEnter={(e) => e.currentTarget.style.color = "#F0EDE6"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#8A8680"}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel plan"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-[#141414] border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle style={{ color: "#F0EDE6" }}>Cancel your subscription?</AlertDialogTitle>
                <AlertDialogDescription style={{ color: "#8A8680" }}>
                  You'll keep access until{" "}
                  <span style={{ color: "#F0EDE6" }} className="font-medium">
                    {subscription.currentPeriodEnd
                      ? format(new Date(subscription.currentPeriodEnd), "PPP")
                      : "the end of your billing period"}
                  </span>
                  . After that, your listings will be paused and you won't be charged again.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  className="bg-transparent border-white/10 hover:bg-white/5"
                  style={{ color: "#8A8680" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "#F0EDE6"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "#8A8680"}
                >
                  Keep subscription
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCancel}
                  className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20"
                  style={{ color: "#ef4444" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "#f87171"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "#ef4444"}
                >
                  Yes, cancel
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </CardHeader>

      <CardContent className="border-t border-white/5 pt-6">
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8A8680" }}>Plan</dt>
            <dd className="font-medium flex items-center gap-2" style={{ color: "#F0EDE6" }}>
              {PLAN_LABELS[subscription.plan] ?? subscription.plan}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider mb-1" style={{ color: "#8A8680" }}>Billing</dt>
            <dd className="font-medium" style={{ color: "#F0EDE6" }}>Monthly</dd>
          </div>
          {subscription.paystackCustomerId && (
            <div className="col-span-2">
              <dt className="text-xs uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "#8A8680" }}>
                <CreditCard className="w-3 h-3" />
                Customer ID
              </dt>
              <dd className="font-mono text-xs truncate" style={{ color: "#8A8680" }}>
                {subscription.paystackCustomerId}
              </dd>
            </div>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}

