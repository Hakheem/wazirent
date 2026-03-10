import { redirect } from "next/navigation";
import { verifyTransaction } from "@/lib/paystack";
import prisma from "@/lib/prisma";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";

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

    if (success) {
      // Mark payment success (may already be done by webhook — that's fine)
      await prisma.payment.updateMany({
        where: { reference: ref, status: "pending" },
        data: { status: "success" },
      });

      // Always upsert subscription regardless of whether updateMany touched rows
      const payment = await prisma.payment.findFirst({
        where: { reference: ref },
      });

      if (payment?.userId) {
        const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        const planStr = (payment.plan ?? "STARTER").toUpperCase();
        const validPlans = ["FREE", "STARTER", "PRO"];
        const plan = (validPlans.includes(planStr) ? planStr : "STARTER") as "FREE" | "STARTER" | "PRO";

        await prisma.subscription.upsert({
          where: { userId: payment.userId },
          update: {
            status: "ACTIVE",
            currentPeriodEnd: periodEnd,
            plan,
          },
          create: {
            userId: payment.userId,
            status: "ACTIVE",
            currentPeriodEnd: periodEnd,
            plan,
          },
        });
      }
    } else {
      await prisma.payment.updateMany({
        where: { reference: ref, status: "pending" },
        data: { status: "failed" },
      });
    }
  } catch (err) {
    console.error("[SubscriptionCallback]", err);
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
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#0F0F0F]">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-[#C9A84C] animate-spin mx-auto mb-4" />
        <p className="text-[#8A8680]">Verifying your payment...</p>
      </div>
    </div>
  );
}

function CallbackContent({ success, message, reference }: { success: boolean; message: string; reference: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#0F0F0F]">
      <div className="max-w-md w-full">
        <div className="bg-[#141414] border border-white/5 rounded-xl p-8 text-center space-y-6 shadow-2xl">
          <div className="flex justify-center">
            <div className={cn("w-20 h-20 rounded-full flex items-center justify-center", success ? "bg-green-500/10" : "bg-red-500/10")}>
              {success ? <CheckCircle2 className="w-10 h-10 text-green-500" /> : <XCircle className="w-10 h-10 text-red-400" />}
            </div>
          </div>

          <div className="space-y-2">
            <h1 className={cn("text-2xl font-serif", success ? "text-[#F0EDE6]" : "text-red-400")}>
              {success ? "Subscription Active!" : "Payment Failed"}
            </h1>
            <p className="text-[#8A8680] text-sm leading-relaxed">{message}</p>
          </div>

          {success && (
            <div className="bg-[#0F0F0F] border border-white/5 rounded-lg p-3">
              <p className="text-[10px] text-[#5A5750] uppercase tracking-wider mb-1">Transaction Reference</p>
              <p className="font-mono text-xs text-[#C9A84C] break-all">{reference}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button asChild className="flex-1 bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F]">
              <Link href="/dashboard/subscription">{success ? "View Subscription" : "Try Again"}</Link>
            </Button>
            {success && (
              <Button asChild variant="outline" className="flex-1 border-white/10 text-[#8A8680] hover:text-[#F0EDE6] hover:border-[#C9A84C]/30">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            )}
          </div>

          {!success && (
            <p className="text-[10px] text-[#5A5750]">
              Need help?{" "}
              <Link href="/contact" className="text-[#C9A84C] hover:underline">Contact Support</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

