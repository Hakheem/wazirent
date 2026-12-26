"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format, isValid } from "date-fns";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Calendar,
  CreditCard,
} from "lucide-react";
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
  trialEndsAt: Date | string | null;
  currentPeriodEnd: Date | string | null;
  paystackCustomerId: string | null;
  paystackSubscriptionId: string | null;
};

const PLAN_LABELS: Record<string, string> = {
  FREE: "Free Trial",
  STARTER: "Starter",
  PRO: "Pro",
};

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    icon: typeof CheckCircle2;
    className: string;
    barClassName: string;
  }
> = {
  ACTIVE: {
    label: "Active",
    icon: CheckCircle2,
    className: "border-emerald-600/25 bg-emerald-600/10 text-emerald-700",
    barClassName: "bg-emerald-600/60",
  },
  TRIALING: {
    label: "Trial",
    icon: CheckCircle2,
    className: "border-sky-600/25 bg-sky-600/10 text-sky-700",
    barClassName: "bg-sky-600/60",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    className: "border-red-600/25 bg-red-600/10 text-red-700",
    barClassName: "bg-red-600/60",
  },
  PAST_DUE: {
    label: "Past Due",
    icon: AlertCircle,
    className: "border-amber-600/25 bg-amber-600/10 text-amber-800",
    barClassName: "bg-amber-600/60",
  },
};

interface Props {
  subscription: Subscription | null;
  userId: string;
}

function formatPlanDate(value: Date | string | null): string {
  if (!value) return "—";
  const parsed = value instanceof Date ? value : new Date(value);
  return isValid(parsed) ? format(parsed, "PPP") : "—";
}

function toDateOrNull(value: Date | string | null): Date | null {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  return isValid(parsed) ? parsed : null;
}

export function SubscriptionCard({ subscription }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState<string | null>(null);

  if (!subscription) {
    return (
      <Card className="border-line bg-surface shadow-card">
        <CardHeader>
          <CardTitle className="font-serif text-xl font-normal text-ink">
            No active subscription
          </CardTitle>
          <CardDescription className="text-ink-muted">
            Choose a plan below to start listing your properties and access premium features.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const effectiveStatus = optimisticStatus ?? subscription.status;
  const trialEndsAt = toDateOrNull(subscription.trialEndsAt);
  const currentPeriodEnd = toDateOrNull(subscription.currentPeriodEnd);
  const now = new Date();

  const trialExpired =
    effectiveStatus === "TRIALING" && trialEndsAt !== null && trialEndsAt <= now;

  const statusCfg = trialExpired
    ? {
        label: "Trial expired",
        icon: AlertCircle,
        className: "border-amber-600/25 bg-amber-600/10 text-amber-800",
        barClassName: "bg-amber-600/60",
      }
    : STATUS_CONFIG[effectiveStatus] ?? STATUS_CONFIG.PAST_DUE;

  const StatusIcon = statusCfg.icon;
  const canCancel =
    Boolean(subscription.paystackSubscriptionId) &&
    (effectiveStatus === "ACTIVE" ||
      (effectiveStatus === "TRIALING" && !trialExpired));

  const handleCancel = async () => {
    if (!subscription.paystackSubscriptionId) return;
    setLoading(true);
    try {
      const res = await cancelSubscription(subscription.paystackSubscriptionId);
      if (res.success) {
        setOptimisticStatus("CANCELLED");
        toast.success("Subscription cancelled. Access remains until period end.");
        setCancelDialogOpen(false);
        startTransition(() => {
          router.refresh();
        });
      } else {
        toast.error(res.error ?? "Failed to cancel. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const busy = loading || isPending;

  return (
    <Card className="overflow-hidden border-line bg-surface shadow-card">
      <div className={cn("h-1 w-full", statusCfg.barClassName)} />
      <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <CardTitle className="font-serif text-2xl font-normal text-ink">
              {PLAN_LABELS[subscription.plan] ?? subscription.plan} Plan
            </CardTitle>
            <Badge
              variant="outline"
              className={cn("border px-2.5 py-0.5 text-[11px]", statusCfg.className)}
            >
              <StatusIcon className="mr-1 inline h-3 w-3" />
              {statusCfg.label}
            </Badge>
          </div>

          <CardDescription className="flex items-start gap-1.5 text-ink-muted">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />
            <span>
              {effectiveStatus === "ACTIVE" &&
                `Renews on ${formatPlanDate(currentPeriodEnd)}`}
              {effectiveStatus === "TRIALING" &&
                !trialExpired &&
                `Trial ends ${formatPlanDate(trialEndsAt)}`}
              {trialExpired &&
                `Trial expired on ${formatPlanDate(trialEndsAt)}. Please choose a plan to continue.`}
              {effectiveStatus === "CANCELLED" &&
                `Access until ${formatPlanDate(currentPeriodEnd)}`}
              {effectiveStatus === "PAST_DUE" &&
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
                disabled={busy}
                className="border-line bg-paper text-ink-muted hover:border-gold-ink hover:text-ink"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cancel plan"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-line bg-paper text-ink">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
                  Cancel your subscription?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-ink-muted">
                  You&apos;ll keep access until{" "}
                  <span className="font-medium text-ink">
                    {currentPeriodEnd
                      ? format(currentPeriodEnd, "PPP")
                      : "the end of your billing period"}
                  </span>
                  . After that, your listings will be paused and you won&apos;t be charged again.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-line bg-surface text-ink hover:bg-paper">
                  Keep subscription
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCancel}
                  disabled={busy}
                  className="border border-red-600/25 bg-red-600/10 text-red-700 hover:bg-red-600/20"
                >
                  Yes, cancel
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </CardHeader>

      <CardContent className="border-t border-line pt-6">
        <dl className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-4">
          <div>
            <dt className="mb-1 text-xs uppercase tracking-wider text-ink-muted">Plan</dt>
            <dd className="font-medium text-ink">
              {PLAN_LABELS[subscription.plan] ?? subscription.plan}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs uppercase tracking-wider text-ink-muted">Billing</dt>
            <dd className="font-medium text-ink">Monthly</dd>
          </div>
          {subscription.paystackCustomerId && (
            <div className="col-span-2">
              <dt className="mb-1 flex items-center gap-1 text-xs uppercase tracking-wider text-ink-muted">
                <CreditCard className="h-3 w-3" />
                Customer ID
              </dt>
              <dd className="truncate font-mono text-xs text-ink-muted">
                {subscription.paystackCustomerId}
              </dd>
            </div>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}
