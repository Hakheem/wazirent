import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ListChecks, Users, CreditCard, Clock } from "lucide-react";

export const metadata = { title: "Admin Overview" };

export default async function AdminPage() {
  const [pendingListings, totalAgents, totalListings, totalPayments] = await Promise.all([
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "AGENT" } }),
    prisma.listing.count(),
    prisma.payment.count({ where: { status: "success" } }),
  ]);

  const recentPending = await prisma.listing.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { agent: { select: { name: true, email: true } } },
  });

  const stats = [
    { label: "Pending Approval", value: pendingListings, icon: Clock,      accent: "#C9A84C" },
    { label: "Total Listings",   value: totalListings,   icon: ListChecks,  accent: "#60A5FA" },
    { label: "Total Agents",     value: totalAgents,     icon: Users,       accent: "#34D399" },
    { label: "Successful Pays",  value: totalPayments,   icon: CreditCard,  accent: "#A78BFA" },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Overview</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>Platform health at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-xl p-5 border" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "#5A5750" }}>{label}</span>
              <Icon size={14} style={{ color: accent }} />
            </div>
            <span className="text-3xl font-bold" style={{ color: "#F0EDE6" }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Pending queue preview */}
      <div className="rounded-xl border overflow-hidden" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <h2 className="text-sm font-medium" style={{ color: "#F0EDE6" }}>Awaiting Approval</h2>
          <a href="/admin/listings?status=PENDING" className="text-xs" style={{ color: "#C9A84C" }}>View all →</a>
        </div>

        {recentPending.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm" style={{ color: "#5A5750" }}>
            No pending listings — all clear ✓
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {recentPending.map((l) => (
              <div key={l.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: "#F0EDE6" }}>{l.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#5A5750" }}>
                    {l.city}, {l.county} · by {l.agent.name}
                  </p>
                </div>
                <a
                  href={`/admin/listings/${l.id}`}
                  className="text-xs px-3 py-1.5 rounded-lg border transition-colors hover:bg-[#C9A84C]/10"
                  style={{ borderColor: "rgba(201,168,76,0.3)", color: "#C9A84C" }}
                >
                  Review
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

