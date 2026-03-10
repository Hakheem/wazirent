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

export async function BillingHistory({ userId }: { userId: string }) {
  const payments = await prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  if (payments.length === 0) {
    return (
      <Card className="border-white/5 wr-bg-card">
        <CardHeader>
          <CardTitle style={{ color: "#F0EDE6" }}>Billing History</CardTitle>
          <CardDescription style={{ color: "#8A8680" }}>No payment history yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Receipt style={{ color: "#F0EDE6" }} className="w-12 h-12 mb-4" />
            <p className="text-sm" style={{ color: "#8A8680" }}>Your payment history will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-white/5 bg-[#141414]">
      <CardHeader>
        <CardTitle style={{ color: "#F0EDE6" }}>Billing History</CardTitle>
        <CardDescription style={{ color: "#8A8680" }}>
          Your recent transactions and payments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {payments.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md border border-white/5 hover:border-[#C9A84C]/30 transition-colors bg-[#0F0F0F]"
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "mt-0.5",
                  p.status === "success" ? "text-[#F0EDE6]" : "text-red-400"
                )}>
                  {p.status === "success" ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0" />
                  )}
                </div>
                <div>
                  <p className="font-medium" style={{ color: "#F0EDE6" }}>
                    {p.type === "subscription"
                      ? `${p.plan ?? ""} Plan Subscription`
                      : "Featured Listing Payment"}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "#8A8680" }}>
                    {format(new Date(p.createdAt), "PPP")}
                  </p>
                  {p.reference && (
                    <p className="text-[10px] mt-1 font-mono" style={{ color: "#5A5750" }}>
                      Ref: {p.reference}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-1 ml-8 sm:ml-0">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] px-2 py-0.5 border",
                    p.status === "success" 
                      ? "border-green-500/20 text-green-500 bg-green-500/5" 
                      : "border-red-500/20 text-red-400 bg-red-500/5"
                  )}
                >
                  {p.status}
                </Badge>
                <span className="font-semibold whitespace-nowrap" style={{ color: "#F0EDE6" }}>
                  KES {Number(p.amount).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

