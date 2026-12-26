import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { format, formatDistanceToNow } from "date-fns";
import {
  Phone,
  Building2,
  Mail,
  ListChecks,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { AdminAgentActions } from "../_components/AdminAgentsActions";

export const metadata = { title: "Agent Detail · Admin" };
export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "text-yellow-400 bg-yellow-400/10",
  ACTIVE: "text-green-400 bg-green-400/10",
  REJECTED: "text-red-400 bg-red-400/10",
  ARCHIVED: "text-[#6A6660] bg-white/[0.04]",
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

  const paymentAgg = await prisma.payment.aggregate({
    where: { userId: agent.id, status: "success" },
    _sum: { amount: true },
  });

  const totalRevenue = Number(paymentAgg._sum.amount ?? 0);

  const statCards = [
    {
      label: "Total Listings",
      value: agent._count.listings,
      icon: ListChecks,
      color: "#60A5FA",
    },
    {
      label: "Total Leads",
      value: agent._count.leads,
      icon: TrendingUp,
      color: "#34D399",
    },
    {
      label: "Revenue Paid",
      value: `KES ${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: "#C9A84C",
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/agents"
          className="text-xs transition-colors hover:text-[#F0EDE6]"
          style={{ color: "#7A7670" }}
        >
          ← Agents
        </Link>
        <Link
          href={`/admin/listings?q=${encodeURIComponent(agent.name ?? agent.email)}`}
          className="inline-flex items-center gap-1 text-xs transition-colors hover:underline"
          style={{ color: "#C9A84C" }}
        >
          All agent listings <ArrowUpRight size={13} />
        </Link>
      </div>

      {/* Agent profile card */}
      <div
        className="rounded-xl border p-6"
        style={{ background: "#141414", borderColor: "rgba(255,255,255,0.055)" }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div
            className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xl font-medium"
            style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}
          >
            {agent.image ? (
              <Image
                src={agent.image}
                alt={agent.name ?? agent.email}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              (agent.name ?? agent.email).charAt(0).toUpperCase()
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-xl" style={{ color: "#E6E2D8" }}>
                {agent.name ?? "—"}
              </h1>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  agent.isActive
                    ? "bg-green-400/10 text-green-400"
                    : "bg-red-400/10 text-red-400"
                }`}
              >
                {agent.isActive ? "Active" : "Suspended"}
              </span>
            </div>

            <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              <p className="flex items-center gap-2 text-xs" style={{ color: "#8A8680" }}>
                <Mail size={12} style={{ color: "#5A5750" }} />
                <span className="truncate">{agent.email}</span>
              </p>
              {agent.phone && (
                <p className="flex items-center gap-2 text-xs" style={{ color: "#8A8680" }}>
                  <Phone size={12} style={{ color: "#5A5750" }} />
                  {agent.phone}
                </p>
              )}
              {agent.agencyName && (
                <p className="flex items-center gap-2 text-xs" style={{ color: "#8A8680" }}>
                  <Building2 size={12} style={{ color: "#5A5750" }} />
                  <span className="truncate">{agent.agencyName}</span>
                </p>
              )}
            </div>

            <p className="mt-2.5 text-xs" style={{ color: "#5A5750" }}>
              Joined {format(new Date(agent.createdAt), "PPP")}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border p-5"
            style={{ background: "#141414", borderColor: "rgba(255,255,255,0.055)" }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span
                className="text-[11px] uppercase tracking-widest"
                style={{ color: "#5A5750" }}
              >
                {label}
              </span>
              <Icon size={13} style={{ color }} />
            </div>
            <span className="text-2xl font-bold tabular-nums" style={{ color: "#E6E2D8" }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Actions panel */}
      <div className="[&_button]:cursor-pointer">
        <AdminAgentActions agent={{ id: agent.id, isActive: agent.isActive }} />
      </div>

      {/* Listings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium" style={{ color: "#D6D1C6" }}>
            Listings ({agent._count.listings})
          </h2>
          <span className="text-xs" style={{ color: "#5A5750" }}>
            Latest {agent.listings.length}
          </span>
        </div>

        {agent.listings.length === 0 ? (
          <div
            className="rounded-xl border py-12 text-center text-sm"
            style={{
              background: "#121212",
              borderColor: "rgba(255,255,255,0.04)",
              color: "#5A5750",
            }}
          >
            No listings yet.
          </div>
        ) : (
          <div
            className="overflow-x-auto rounded-xl border"
            style={{
              background: "#111111",
              borderColor: "rgba(255,255,255,0.045)",
            }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    background: "#0D0D0D",
                    borderColor: "rgba(255,255,255,0.04)",
                  }}
                >
                  {["Listing", "Type", "Status", "Leads", "Submitted", ""].map((h) => (
                    <th
                      key={h || "link"}
                      className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest"
                      style={{ color: "#57534E" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody
                className="divide-y"
                style={{ borderColor: "rgba(255,255,255,0.035)" }}
              >
                {agent.listings.map((l) => (
                  <tr
                    key={l.id}
                    className="transition-colors hover:bg-white/[0.015]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border"
                          style={{
                            background: "#1C1C1C",
                            borderColor: "rgba(255,255,255,0.05)",
                          }}
                        >
                          {l.images[0] && (
                            <Image
                              src={l.images[0]}
                              alt={l.title}
                              fill
                              sizes="32px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="max-w-[220px] truncate text-xs font-medium"
                            style={{ color: "#C8C3B8" }}
                          >
                            {l.title}
                          </p>
                          <p className="text-[11px]" style={{ color: "#5A5750" }}>
                            {l.city}, {l.county} · KES {Number(l.price).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded border px-2 py-1 font-mono text-[11px]"
                        style={{
                          background: "#171717",
                          borderColor: "rgba(255,255,255,0.04)",
                          color: "#7A7670",
                        }}
                      >
                        {l.type.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-[11px] font-medium ${
                          STATUS_STYLES[l.status] ?? "text-[#7A7670] bg-white/[0.03]"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums" style={{ color: "#7A7670" }}>
                      {l._count.leads}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#57534E" }}>
                      {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/listings/${l.id}`}
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition-colors hover:bg-white/[0.03]"
                        style={{
                          borderColor: "rgba(255,255,255,0.06)",
                          color: "#8A8680",
                        }}
                      >
                        Review <ArrowUpRight size={11} />
                      </Link>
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

