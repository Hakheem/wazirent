import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { verifyTransaction } from "@/lib/paystack";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function SubscriptionCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const { reference, trxref } = await searchParams;
  const ref = reference ?? trxref;
  if (!ref) redirect("/dashboard/subscription");

  let success = false;
  let message = "";

  try {
    const tx = await verifyTransaction(ref);
    success = tx.status === "success";
    message = success
      ? "Your subscription is now active. Welcome aboard!"
      : "Payment was not completed. Please try again or contact support.";

    const payment = await prisma.payment.findFirst({
      where: { reference: ref },
    });

    if (success) {
      await prisma.payment.updateMany({
        where: { reference: ref, status: "pending" },
        data: { status: "success" },
      });

      if (payment?.userId) {
        const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        const planStr = (payment.plan ?? "STARTER").toUpperCase();
        const validPlans = ["FREE", "STARTER", "PRO"] as const;
        const plan = validPlans.includes(planStr as (typeof validPlans)[number])
          ? (planStr as (typeof validPlans)[number])
          : "STARTER";

        const customerCode =
          typeof tx.customer?.customer_code === "string"
            ? tx.customer.customer_code
            : payment.paystackCustomerId ?? undefined;

        await prisma.subscription.upsert({
          where: { userId: payment.userId },
          update: {
            status: "ACTIVE",
            currentPeriodEnd: periodEnd,
            plan,
            ...(customerCode ? { paystackCustomerId: customerCode } : {}),
          },
          create: {
            userId: payment.userId,
            status: "ACTIVE",
            currentPeriodEnd: periodEnd,
            plan,
            ...(customerCode ? { paystackCustomerId: customerCode } : {}),
          },
        });
      }
    } else {
      await prisma.payment.updateMany({
        where: { reference: ref, status: "pending" },
        data: { status: "failed" },
      });
    }
  } catch {
    message = "Could not verify payment. Please contact support if you were charged.";
  }

  return (
    <Suspense fallback={<CallbackLoading />}>
      <CallbackContent success={success} message={message} reference={ref} />
    </Suspense>
  );
}

function CallbackLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper p-6">
      <div className="text-center">
        <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-gold-ink" />
        <p className="text-ink-muted">Verifying your payment...</p>
      </div>
    </div>
  );
}

function CallbackContent({
  success,
  message,
  reference,
}: {
  success: boolean;
  message: string;
  reference: string;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper p-6">
      <div className="w-full max-w-md">
        <div className="space-y-6 rounded-2xl border border-line bg-surface p-8 text-center shadow-lift">
          <div className="flex justify-center">
            <div
              className={cn(
                "flex h-20 w-20 items-center justify-center rounded-full",
                success ? "bg-emerald-600/10" : "bg-red-600/10",
              )}
            >
              {success ? (
                <CheckCircle2 className="h-10 w-10 text-emerald-700" />
              ) : (
                <XCircle className="h-10 w-10 text-red-700" />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h1 className={cn("font-serif text-2xl", success ? "text-ink" : "text-red-700")}>
              {success ? "Subscription Active!" : "Payment Failed"}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
          </div>

          {success && (
            <div className="rounded-xl border border-line bg-paper p-3">
              <p className="mb-1 text-[10px] uppercase tracking-wider text-ink-muted">
                Transaction Reference
              </p>
              <p className="break-all font-mono text-xs text-gold-ink">{reference}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-4 sm:flex-row">
            <Button asChild className="flex-1 bg-gold font-semibold text-ink hover:bg-gold-light">
              <Link href="/dashboard/subscription">
                {success ? "View Subscription" : "Try Again"}
              </Link>
            </Button>
            {success && (
              <Button
                asChild
                variant="outline"
                className="flex-1 border-line bg-paper text-ink-muted hover:text-ink"
              >
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            )}
          </div>

          {!success && (
            <p className="text-[11px] text-ink-muted">
              Need help?{" "}
              <Link href="/contact" className="text-gold-ink hover:underline">
                Contact Support
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

