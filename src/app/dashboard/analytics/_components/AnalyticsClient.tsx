"use client";

import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";
import { Building2, Users, Star, MailOpen, TrendingUp, ExternalLink } from "lucide-react";
import type { AnalyticsData } from "@/actions/analytics";

// ─── Theme tokens ─────────────────────────────────────────────────────────────
const GOLD     = "#C9A84C";
const GOLD_30  = "rgba(201,168,76,0.30)";
const TEXT_DIM = "#5A5750";
const BORDER   = "rgba(255,255,255,0.07)";

const STATUS_COLORS: Record<string, string> = {
  ACTIVE:            "#4CAF7C",
  PENDING:           "#C9A84C",
  SOLD:              "#7C9CF0",
  RENTED:            "#A47CF0",
  INACTIVE:          "#3A3A3A",
  ARCHIVED:          "#3A3A3A",
  REJECTED:          "#EF4444",
  NEW:               "#C9A84C",
  CONTACTED:         "#7C9CF0",
  VIEWING_SCHEDULED: "#4CAF7C",
  CLOSED:            "#A47CF0",
  LOST:              "#5A5750",
};

function statusColor(s: string) { return STATUS_COLORS[s] ?? GOLD; }

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: {
  active?:  boolean;
  payload?: { value: number; name?: string; color?: string }[];
  label?:   string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1A1A1A] border border-white/[0.08] rounded-[6px] px-3 py-2 shadow-xl">
      {label && <p className="font-sans text-[10px] text-[#5A5750] mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-sans text-[12px] font-medium" style={{ color: p.color ?? GOLD }}>
          {p.name ? `${p.name}: ` : ""}{p.value}
        </p>
      ))}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  label, value, icon: Icon, accent = false, sub,
}: {
  label:   string;
  value:   number | string;
  icon:    React.ElementType;
  accent?: boolean;
  sub?:    string;
}) {
  return (
    <div className={`rounded-[10px] border p-5 flex flex-col gap-3 ${
      accent
        ? "bg-[rgba(201,168,76,0.04)] border-[rgba(201,168,76,0.2)]"
        : "bg-[#141414] border-white/[0.07]"
    }`}>
      <div className="flex items-center justify-between">
        <span className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750]">
          {label}
        </span>
        <div className={`w-8 h-8 rounded-[6px] flex items-center justify-center ${
          accent ? "bg-[rgba(201,168,76,0.12)]" : "bg-white/[0.04]"
        }`}>
          <Icon size={15} className={accent ? "text-[#C9A84C]" : "text-[#5A5750]"} />
        </div>
      </div>
      <div>
        <p className={`font-serif text-[32px] font-light ${accent ? "text-[#C9A84C]" : "text-[#F0EDE6]"}`}>
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        {sub && <p className="font-sans text-[11px] text-[#3A3A3A] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#141414] border border-white/[0.07] rounded-[10px] p-5">
      <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750] mb-5">{title}</p>
      {children}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function AnalyticsClient({
  data, isAdmin,
}: {
  data:    AnalyticsData;
  isAdmin: boolean;
}) {
  const {
    totalListings, activeListings, featuredListings,
    totalLeads, unreadLeads,
    listingsByStatus, leadsByStatus,
    leadsOverTime, topListings,
  } = data;

  // Sparse date labels — only show every 5th tick
  const areaData = leadsOverTime.map((d, i) => ({
    ...d,
    label: i % 5 === 0
      ? new Date(d.date).toLocaleDateString("en-KE", { day: "numeric", month: "short" })
      : "",
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">

      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-[28px] font-light text-[#F0EDE6]">
          {isAdmin ? "Platform Analytics" : "My Analytics"}
        </h1>
        <p className="font-sans text-[13px] text-[#5A5750] mt-1">
          Overview of your listings and enquiry activity
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <StatCard label="Total listings"  value={totalListings}   icon={Building2} />
        <StatCard label="Active"          value={activeListings}  icon={TrendingUp} />
        <StatCard label="Featured"        value={featuredListings} icon={Star} accent />
        <StatCard label="Total enquiries" value={totalLeads}      icon={Users} />
        <StatCard label="Unread"          value={unreadLeads}     icon={MailOpen}
          accent={unreadLeads > 0}
          sub={unreadLeads > 0 ? "Need attention" : "All caught up"} />
      </div>

      {/* Leads over time */}
      <div className="mb-6">
        <Section title="Enquiries — last 30 days">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={areaData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={GOLD} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: TEXT_DIM, fontSize: 10, fontFamily: "sans-serif" }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: TEXT_DIM, fontSize: 10, fontFamily: "sans-serif" }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: GOLD_30, strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="count"
                name="Enquiries"
                stroke={GOLD}
                strokeWidth={1.5}
                fill="url(#goldGrad)"
                dot={false}
                activeDot={{ r: 4, fill: GOLD, stroke: "#0F0F0F", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Section>
      </div>

      {/* Two-column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        {/* Enquiries by status — bar */}
        <Section title="Enquiries by status">
          {leadsByStatus.length === 0 ? (
            <p className="font-sans text-[12px] text-[#3A3A3A] py-8 text-center">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={leadsByStatus}
                margin={{ top: 4, right: 8, bottom: 0, left: -24 }}
                barCategoryGap="35%">
                <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                <XAxis
                  dataKey="status"
                  tick={{ fill: TEXT_DIM, fontSize: 9, fontFamily: "sans-serif" }}
                  axisLine={false} tickLine={false}
                  // ← explicit string type fixes the implicit `any` TS error
                  tickFormatter={(s: string) => s.replace(/_/g, " ")}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: TEXT_DIM, fontSize: 10, fontFamily: "sans-serif" }}
                  axisLine={false} tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="count" name="Leads" radius={[3, 3, 0, 0]}>
                  {leadsByStatus.map(entry => (
                    <Cell key={entry.status} fill={statusColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Section>

        {/* Listings by status — pie */}
        <Section title="Listings by status">
          {listingsByStatus.length === 0 ? (
            <p className="font-sans text-[12px] text-[#3A3A3A] py-8 text-center">No data yet</p>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie
                    data={listingsByStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%" cy="50%"
                    innerRadius={52} outerRadius={80}
                    paddingAngle={3}
                    strokeWidth={0}>
                    {listingsByStatus.map(entry => (
                      <Cell key={entry.status} fill={statusColor(entry.status)} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="flex flex-col gap-2">
                {listingsByStatus.map(({ status, count }) => (
                  <div key={status} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: statusColor(status) }} />
                    <span className="font-sans text-[11px] text-[#8A8680]">
                      {status.replace(/_/g, " ")}
                    </span>
                    <span className="font-sans text-[11px] font-medium text-[#F0EDE6] ml-auto pl-3">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Section>
      </div>

      {/* Top listings table */}
      <Section title="Top listings by enquiries">
        {topListings.length === 0 ? (
          <p className="font-sans text-[12px] text-[#3A3A3A] py-8 text-center">No listings yet</p>
        ) : (
          <div className="flex flex-col divide-y divide-white/[0.05]">
            {topListings.map((l, i) => (
              <div key={l.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <span className="font-serif text-[18px] font-light text-[#2A2A2A] w-5 shrink-0 text-center">
                  {i + 1}
                </span>
                <div className="w-12 h-10 rounded-[5px] overflow-hidden bg-[#1A1A1A] shrink-0">
                  {l.images[0]
                    ? <img src={l.images[0]} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center">
                        <Building2 size={12} className="text-[#3A3A3A]" />
                      </div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-[13px] text-[#F0EDE6] truncate">{l.title}</p>
                  <p className="font-sans text-[11px] text-[#5A5750]">{l.city}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="font-serif text-[18px] font-light text-[#C9A84C]">{l.leadCount}</p>
                    <p className="font-sans text-[9px] uppercase tracking-wide text-[#3A3A3A]">enquiries</p>
                  </div>
                  <Link href={`/properties/${l.slug}`} target="_blank"
                    className="w-7 h-7 rounded-[5px] bg-white/[0.04] border border-white/[0.07]
                               flex items-center justify-center hover:bg-white/[0.08] transition-colors">
                    <ExternalLink size={11} className="text-[#5A5750]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

