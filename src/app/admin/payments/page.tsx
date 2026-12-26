import prisma from "@/lib/prisma";
import { format, subDays } from "date-fns";
import { CreditCard, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { AdminPaymentsTable, type PaymentRow } from "./_components/AdminPaymentsTable";
import {
  PaymentsTrendChart,
  type PaymentsTrendPoint,
} from "./_components/PaymentsTrendChart";

export const metadata = { title: "Payments · Admin" };
export const dynamic = "force-dynamic";

function buildDailyPaymentsTrend(
  payments: { createdAt: Date; amount: { toString(): string } | number | null }[],
  days = 30,
): PaymentsTrendPoint[] {
  const map = new Map<string, { amount: number; count: number }>();
  for (let i = days - 1; i >= 0; i--) {
    map.set(format(subDays(new Date(), i), "MMM d"), { amount: 0, count: 0 });
  }
  for (const p of payments) {
    const key = format(new Date(p.createdAt), "MMM d");
    const entry = map.get(key);
    if (entry) {
      entry.amount += Number(p.amount ?? 0);
      entry.count += 1;
    }
  }
  return Array.from(map.entries()).map(([date, stats]) => ({
    date,
    amount: stats.amount,
    count: stats.count,
  }));
}

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { q = "", status = "ALL", page = "1" } = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const take = 25;
  const skip = (currentPage - 1) * take;

  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  const where = {
    ...(status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { user: { name: { contains: q, mode: "insensitive" as const } } },
            { user: { email: { contains: q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [
    payments,
    total,
    stats,
    thisMonthRevenue,
    lastMonthRevenue,
    counts,
    trendPayments,
  ] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
        listing: { select: { id: true, title: true } },
      },
    }),
    prisma.payment.count({ where }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: "success" },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "success",
        createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) },
      },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "success",
        createdAt: {
          gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          lt: new Date(now.getFullYear(), now.getMonth(), 1),
        },
      },
    }),
    prisma.payment.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.payment.findMany({
      where: { status: "success", createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, amount: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const trendData = buildDailyPaymentsTrend(trendPayments);

  const thisMonth = Number(thisMonthRevenue._sum.amount ?? 0);
  const lastMonth = Number(lastMonthRevenue._sum.amount ?? 0);
  const growth = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;

  const serializedPayments: PaymentRow[] = payments.map((p) => ({
    id: p.id,
    amount: Number(p.amount),
    status: p.status,
    type: p.type,
    reference: p.reference,
    createdAt: p.createdAt.toISOString(),
    user: p.user,
    listing: p.listing,
  }));

  const statCards = [
    {
      label: "Lifetime Revenue",
      value: `KES ${Number(stats._sum.amount ?? 0).toLocaleString()}`,
      icon: TrendingUp,
      accent: "#C9A84C",
    },
    {
      label: "This Month",
      value: `KES ${thisMonth.toLocaleString()}`,
      sub:
        growth >= 0
          ? `+${growth.toFixed(1)}% vs last month`
          : `${growth.toFixed(1)}% vs last month`,
      icon: CreditCard,
      accent: growth >= 0 ? "#34D399" : "#F87171",
    },
    {
      label: "Successful Txns",
      value: stats._count._all,
      icon: CheckCircle2,
      accent: "#34D399",
    },
    {
      label: "Pending / Failed",
      value: (countMap["pending"] ?? 0) + (countMap["failed"] ?? 0),
      icon: Clock,
      accent: "#F87171",
    },
  ];

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl" style={{ color: "#F0EDE6" }}>
          Payments
        </h1>
        <p className="mt-1 text-sm" style={{ color: "#8A8680" }}>
          Transaction records and revenue tracking.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xl border p-5"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span
                className="text-[11px] uppercase tracking-widest"
                style={{ color: "#5A5750" }}
              >
                {label}
              </span>
              <Icon size={13} style={{ color: accent }} />
            </div>
            <p className="text-xl font-bold" style={{ color: "#F0EDE6" }}>
              {value}
            </p>
            {sub && (
              <p className="mt-1 text-[11px]" style={{ color: accent }}>
                {sub}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Performance line chart */}
      <PaymentsTrendChart data={trendData} />

      <AdminPaymentsTable
        payments={serializedPayments}
        total={total}
        page={currentPage}
        take={take}
        q={q}
        status={status}
        countMap={countMap}
      />
    </div>
  );
}
