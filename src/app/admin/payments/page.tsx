import prisma from "@/lib/prisma";
import { format, subDays } from "date-fns";
import { CreditCard, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { AdminPaymentsTable } from "./_components/AdminPaymentsTable";

export const metadata = { title: "Payments · Admin" };

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { q = "", status = "ALL", page = "1" } = await searchParams;
  const take = 25;
  const skip = (Number(page) - 1) * take;

  const where = {
    ...(status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { user: { name:  { contains: q, mode: "insensitive" as const } } },
            { user: { email: { contains: q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [payments, total, stats, thisMonthRevenue, lastMonthRevenue] = await Promise.all([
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
    // Aggregate stats
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { status: "success" },
    }),
    // This month
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "success",
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
    // Last month
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "success",
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
          lt:  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);

  const counts = await prisma.payment.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));

  const thisMonth = Number(thisMonthRevenue._sum.amount ?? 0);
  const lastMonth = Number(lastMonthRevenue._sum.amount ?? 0);
  const growth    = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;

  const statCards = [
    {
      label:   "Lifetime Revenue",
      value:   `KES ${Number(stats._sum.amount ?? 0).toLocaleString()}`,
      icon:    TrendingUp,
      accent:  "#C9A84C",
    },
    {
      label:   "This Month",
      value:   `KES ${thisMonth.toLocaleString()}`,
      sub:     growth >= 0 ? `+${growth.toFixed(1)}% vs last month` : `${growth.toFixed(1)}% vs last month`,
      icon:    CreditCard,
      accent:  growth >= 0 ? "#34D399" : "#F87171",
    },
    {
      label:   "Successful Txns",
      value:   stats._count._all,
      icon:    CheckCircle2,
      accent:  "#34D399",
    },
    {
      label:   "Pending / Failed",
      value:   (countMap["pending"] ?? 0) + (countMap["failed"] ?? 0),
      icon:    Clock,
      accent:  "#F87171",
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Payments</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>
          Transaction records and revenue tracking.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-xl p-5 border"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "#5A5750" }}>
                {label}
              </span>
              <Icon size={13} style={{ color: accent }} />
            </div>
            <p className="text-xl font-bold" style={{ color: "#F0EDE6" }}>{value}</p>
            {sub && <p className="text-[11px] mt-1" style={{ color: accent }}>{sub}</p>}
          </div>
        ))}
      </div>

      <AdminPaymentsTable
        payments={payments as any}
        total={total}
        page={Number(page)}
        take={take}
        q={q}
        status={status}
        countMap={countMap}
      />
    </div>
  );
}
