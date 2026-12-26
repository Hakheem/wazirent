import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BillingHistory } from "../subscription/_components/BillingHistory";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payments | Dashboard | WaziRent",
  description: "View your Paystack payment receipts and billing history",
};

export default async function DashboardPaymentsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const userId = session.user.id;
  const payments = await prisma.payment.findMany({
    where: { userId },
    select: { amount: true, status: true },
  });

  const totalPaid = payments
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-normal text-ink">Payments</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Track subscription charges and featured listing receipts
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface px-4 py-3 shadow-card">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">Total Paid</p>
            <p className="font-serif text-2xl text-ink">
              KES {totalPaid.toLocaleString("en-KE")}
            </p>
          </div>
        </div>

        <BillingHistory userId={userId} limit={50} />
      </div>
    </div>
  );
}

