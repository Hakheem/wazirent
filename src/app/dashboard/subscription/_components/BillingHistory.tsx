import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { CheckCircle2, XCircle, Receipt } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export async function BillingHistory({
  userId,
  limit = 10,
}: {
  userId: string;
  limit?: number;
}) {
  const payments = await prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  if (payments.length === 0) {
    return (
      <Card className="border-line bg-surface shadow-card">
        <CardHeader>
          <CardTitle className="font-serif text-xl font-normal text-ink">Billing History</CardTitle>
          <CardDescription className="text-ink-muted">No payment history yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Receipt className="mb-4 h-12 w-12 text-ink-muted/60" />
            <p className="text-sm text-ink-muted">Your payment history will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-line bg-surface shadow-card">
      <CardHeader>
        <CardTitle className="font-serif text-xl font-normal text-ink">Billing History</CardTitle>
        <CardDescription className="text-ink-muted">
          Your recent transactions and payments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {payments.map((p) => {
            const isSuccess = p.status === "success";
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper p-4 transition-colors hover:border-gold-line sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className={cn("mt-0.5", isSuccess ? "text-emerald-700" : "text-red-700")}>
                    {isSuccess ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-ink">
                      {p.type === "subscription"
                        ? `${p.plan ?? ""} Plan Subscription`
                        : "Featured Listing Payment"}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {format(new Date(p.createdAt), "PPP")}
                    </p>
                    {p.reference && (
                      <p className="mt-1 font-mono text-[10px] text-ink-muted">
                        Ref: {p.reference}
                      </p>
                    )}
                  </div>
                </div>

                <div className="ml-8 flex flex-row items-center gap-3 sm:ml-0 sm:flex-col sm:items-end sm:gap-1">
                  <Badge
                    variant="outline"
                    className={cn(
                      "border px-2 py-0.5 text-[10px]",
                      isSuccess
                        ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700"
                        : "border-red-600/25 bg-red-600/10 text-red-700",
                    )}
                  >
                    {p.status}
                  </Badge>
                  <span className="whitespace-nowrap font-semibold text-ink">
                    KES {Number(p.amount).toLocaleString("en-KE")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

