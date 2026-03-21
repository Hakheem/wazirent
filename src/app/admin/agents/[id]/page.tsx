import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { format, formatDistanceToNow } from "date-fns";
import { MapPin, Phone, Building2, Mail, ListChecks, TrendingUp } from "lucide-react";
import { AdminAgentActions } from "../_components/AdminAgentsActions"

export const metadata = { title: "Agent Detail · Admin" };

const STATUS_STYLES: Record<string, string> = {
  PENDING:  "text-yellow-400 bg-yellow-400/10",
  ACTIVE:   "text-green-400 bg-green-400/10",
  REJECTED: "text-red-400 bg-red-400/10",
  ARCHIVED: "text-[#5A5750] bg-white/5",
};

export default async function AdminAgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const agent = await prisma.user.findUnique({
    where: { id, role: "AGENT" },
    include: {
      listings: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          title: true,
          city: true,
          county: true,
          type: true,
          status: true,
          price: true,
          images: true,
          createdAt: true,
          _count: { select: { leads: true } },
        },
      },
      _count: { select: { listings: true, leads: true } },
    },
  });

  if (!agent) notFound();

  // Payment total for this agent
  const paymentAgg = await prisma.payment.aggregate({
    where: { userId: agent.id, status: "success" },
    _sum: { amount: true },
  });

  const totalRevenue = Number(paymentAgg._sum.amount ?? 0);

  const statCards = [
    { label: "Total Listings", value: agent._count.listings,          icon: ListChecks, color: "#60A5FA" },
    { label: "Total Leads",    value: agent._count.leads,             icon: TrendingUp,  color: "#34D399" },
    { label: "Revenue Paid",   value: `KES ${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: "#C9A84C" },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <a href="/admin/agents" className="text-xs mt-1" style={{ color: "#5A5750" }}>
          ← Agents
        </a>
      </div>

      {/* Agent profile card */}
      <div
        className="rounded-xl border p-6"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-start gap-5">
          <div
            className="w-16 h-16 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-xl font-medium"
            style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}
          >
            {agent.image ? (
              <img src={agent.image} alt="" className="w-full h-full object-cover" />
            ) : (
              (agent.name ?? agent.email).charAt(0).toUpperCase()
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-serif" style={{ color: "#F0EDE6" }}>
                {agent.name ?? "—"}
              </h1>
              <span
                className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                  agent.isActive
                    ? "bg-green-400/10 text-green-400"
                    : "bg-red-400/10 text-red-400"
                }`}
              >
                {agent.isActive ? "Active" : "Suspended"}
              </span>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-sm flex items-center gap-2" style={{ color: "#8A8680" }}>
                <Mail size={12} style={{ color: "#5A5750" }} /> {agent.email}
              </p>
              {agent.phone && (
                <p className="text-sm flex items-center gap-2" style={{ color: "#8A8680" }}>
                  <Phone size={12} style={{ color: "#5A5750" }} /> {agent.phone}
                </p>
              )}
              {agent.agencyName && (
                <p className="text-sm flex items-center gap-2" style={{ color: "#8A8680" }}>
                  <Building2 size={12} style={{ color: "#5A5750" }} /> {agent.agencyName}
                </p>
              )}
            </div>

            <p className="text-xs mt-2" style={{ color: "#5A5750" }}>
              Joined {format(new Date(agent.createdAt), "PPP")}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl p-5 border"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "#5A5750" }}>
                {label}
              </span>
              <Icon size={13} style={{ color }} />
            </div>
            <span className="text-2xl font-bold" style={{ color: "#F0EDE6" }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Actions panel */}
      <AdminAgentActions agent={{ id: agent.id, isActive: agent.isActive }} />

      {/* Listings */}
      <div>
        <h2 className="text-sm font-medium mb-4" style={{ color: "#F0EDE6" }}>
          Listings ({agent._count.listings})
        </h2>

        {agent.listings.length === 0 ? (
          <div
            className="rounded-xl border py-12 text-center text-sm"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)", color: "#5A5750" }}
          >
            No listings yet.
          </div>
        ) : (
          <div
            className="rounded-xl border overflow-hidden"
            style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                  {["Listing", "Type", "Status", "Leads", "Submitted"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[11px] uppercase tracking-widest font-medium"
                      style={{ color: "#5A5750" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "rgba(255,255,255,0.03)" }}>
                {agent.listings.map((l) => (
                  <tr key={l.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg overflow-hidden shrink-0"
                          style={{ background: "#2A2A2A" }}
                        >
                          {l.images[0] && (
                            <img src={l.images[0]} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium max-w-[160px] truncate" style={{ color: "#F0EDE6" }}>
                            {l.title}
                          </p>
                          <p className="text-[11px]" style={{ color: "#5A5750" }}>
                            {l.city}, {l.county}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-[11px] px-2 py-1 rounded font-mono"
                        style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}
                      >
                        {l.type.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] px-2 py-1 rounded font-medium ${STATUS_STYLES[l.status] ?? ""}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums" style={{ color: "#8A8680" }}>
                      {l._count.leads}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#5A5750" }}>
                      {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
