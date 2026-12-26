"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  Users,
  Star,
  MailOpen,
  TrendingUp,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";
import type { AnalyticsData } from "@/actions/analytics";
import { cn } from "@/lib/utils";

// ─── Chart color tokens ───────────────────────────────────────────────────────
const GOLD = "#C9A84C";
const GOLD_CURSOR = "rgba(201,168,76,0.35)";
const AXIS_TEXT = "#7A756B";
const GRID_LINE = "rgba(122,117,107,0.16)";

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#16A34A",
  PENDING: "#C9A84C",
  SOLD: "#3B82F6",
  RENTED: "#8B5CF6",
  INACTIVE: "#94A3B8",
  ARCHIVED: "#64748B",
  REJECTED: "#DC2626",
  NEW: "#C9A84C",
  CONTACTED: "#3B82F6",
  VIEWING_SCHEDULED: "#16A34A",
  CLOSED: "#8B5CF6",
  LOST: "#64748B",
};

function statusColor(s: string) {
  return STATUS_COLORS[s] ?? GOLD;
}

function formatStatusLabel(s: string) {
  return s
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name?: string; color?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 shadow-lg">
      {label && (
        <p className="mb-1 font-sans text-[11px] font-medium text-ink-muted">{label}</p>
      )}
      {payload.map((p, i) => (
        <p key={i} className="font-sans text-xs font-semibold text-ink">
          {p.name ? `${p.name}: ` : ""}
          <span style={{ color: p.color ?? GOLD }}>{p.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
}

// ─── KPI Stat Card ────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
  sub,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  accent?: boolean;
  sub?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 rounded-xl border p-5 shadow-card transition-colors",
        accent
          ? "border-gold-line bg-gold-soft/45"
          : "border-line bg-surface hover:border-gold-line/70",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {label}
        </span>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
            accent
              ? "border-gold-line bg-gold-soft text-gold-ink"
              : "border-line bg-paper text-ink-muted",
          )}
        >
          <Icon size={16} />
        </div>
      </div>

      <div>
        <p
          className={cn(
            "font-serif text-[34px] font-normal leading-none tracking-tight",
            accent ? "text-gold-ink" : "text-ink",
          )}
        >
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        {sub && <p className="mt-2 font-sans text-xs text-ink-muted">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function Section({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-line bg-surface p-5 shadow-card sm:p-6",
        className,
      )}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-ink">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 font-sans text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function AnalyticsClient({
  data,
  isAdmin,
}: {
  data: AnalyticsData;
  isAdmin: boolean;
}) {
  const {
    totalListings,
    activeListings,
    featuredListings,
    totalLeads,
    unreadLeads,
    listingsByStatus,
    leadsByStatus,
    leadsOverTime,
    topListings,
  } = data;

  const areaData = leadsOverTime.map((d, i) => ({
    ...d,
    label:
      i % 5 === 0 || i === leadsOverTime.length - 1
        ? new Date(d.date).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
          })
        : "",
    fullDate: new Date(d.date).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));

  const leadsIn30d = leadsOverTime.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="w-full pb-20">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal leading-tight text-ink">
            {isAdmin ? "Platform Analytics" : "Analytics"}
          </h1>
          <p className="mt-1 font-sans text-[13px] text-ink-muted">
            Overview of listing performance and enquiry activity
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/leads"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 font-sans text-xs font-medium text-ink no-underline transition-colors hover:border-gold-ink"
          >
            View enquiries <ArrowUpRight size={14} className="text-ink-muted" />
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total listings"
          value={totalListings}
          icon={Building2}
          sub={`${activeListings.toLocaleString()} currently active`}
        />
        <StatCard
          label="Active"
          value={activeListings}
          icon={TrendingUp}
          sub={
            totalListings > 0
              ? `${Math.round((activeListings / totalListings) * 100)}% of total`
              : "No listings yet"
          }
        />
        <StatCard
          label="Featured"
          value={featuredListings}
          icon={Star}
          accent
          sub="Highlighted listings"
        />
        <StatCard
          label="Total enquiries"
          value={totalLeads}
          icon={Users}
          sub={`${leadsIn30d.toLocaleString()} in last 30 days`}
        />
        <StatCard
          label="Unread"
          value={unreadLeads}
          icon={MailOpen}
          accent={unreadLeads > 0}
          sub={unreadLeads > 0 ? "Needs attention" : "All caught up"}
        />
      </div>

      {/* Row 1: Area Chart (8 cols) + Donut Chart (4 cols) */}
      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Section
          title="Enquiries — last 30 days"
          subtitle={`${leadsIn30d.toLocaleString()} enquiries received in this period`}
          className="xl:col-span-8"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={areaData}
                margin={{ top: 8, right: 12, bottom: 0, left: -18 }}
              >
                <defs>
                  <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GOLD} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={GRID_LINE}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: AXIS_TEXT, fontSize: 11, fontFamily: "sans-serif" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: AXIS_TEXT, fontSize: 11, fontFamily: "sans-serif" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload as { fullDate?: string } | undefined)
                      ?.fullDate ?? ""
                  }
                  cursor={{ stroke: GOLD_CURSOR, strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Enquiries"
                  stroke={GOLD}
                  strokeWidth={2}
                  fill="url(#goldAreaGrad)"
                  dot={false}
                  activeDot={{ r: 5, fill: GOLD, stroke: "#FFFFFF", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Section>

        <Section
          title="Listings by status"
          subtitle={`${totalListings.toLocaleString()} total properties`}
          className="xl:col-span-4"
        >
          {listingsByStatus.length === 0 ? (
            <div className="flex h-[260px] items-center justify-center">
              <p className="font-sans text-xs text-ink-muted">No listing data yet</p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-between gap-4 sm:flex-row xl:flex-col">
              <div className="h-[190px] w-full max-w-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={listingsByStatus}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {listingsByStatus.map((entry) => (
                        <Cell key={entry.status} fill={statusColor(entry.status)} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={<ChartTooltip />}
                      formatter={(val, name) => [
                        val ?? 0,
                        formatStatusLabel(String(name ?? "")),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid w-full grid-cols-2 gap-x-4 gap-y-2">
                {listingsByStatus.map(({ status, count }) => (
                  <div
                    key={status}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-sm"
                        style={{ background: statusColor(status) }}
                      />
                      <span className="truncate font-sans text-[11px] text-ink-muted">
                        {formatStatusLabel(status)}
                      </span>
                    </div>
                    <span className="font-sans text-[11px] font-semibold text-ink">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Section>
      </div>

      {/* Row 2: Enquiries by Status (5 cols) + Top Listings (7 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Section
          title="Enquiries by status"
          subtitle="Pipeline breakdown"
          className="xl:col-span-5"
        >
          {leadsByStatus.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center">
              <p className="font-sans text-xs text-ink-muted">No enquiry data yet</p>
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={leadsByStatus}
                  margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                  barCategoryGap="30%"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={GRID_LINE}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="status"
                    tick={{ fill: AXIS_TEXT, fontSize: 10, fontFamily: "sans-serif" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(s: string) => formatStatusLabel(s)}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: AXIS_TEXT, fontSize: 11, fontFamily: "sans-serif" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "rgba(122,117,107,0.08)" }}
                  />
                  <Bar dataKey="count" name="Enquiries" radius={[4, 4, 0, 0]}>
                    {leadsByStatus.map((entry) => (
                      <Cell key={entry.status} fill={statusColor(entry.status)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Section>

        <Section
          title="Top listings by enquiries"
          subtitle="Most popular properties"
          className="xl:col-span-7"
        >
          {topListings.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center">
              <p className="font-sans text-xs text-ink-muted">No listings yet</p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {topListings.map((l, i) => (
                <div
                  key={l.id}
                  className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0 sm:gap-4"
                >
                  <span className="w-5 shrink-0 text-center font-serif text-lg font-medium text-ink-muted/70">
                    {i + 1}
                  </span>

                  <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-paper">
                    {l.images[0] ? (
                      <Image
                        src={l.images[0]}
                        alt={l.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Building2 size={14} className="text-ink-muted/60" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-sans text-[13px] font-medium text-ink">
                      {l.title}
                    </p>
                    <p className="truncate font-sans text-[11px] text-ink-muted">
                      {l.city}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="font-serif text-lg font-medium leading-none text-gold-ink">
                        {l.leadCount.toLocaleString()}
                      </p>
                      <p className="mt-1 font-sans text-[10px] uppercase tracking-wide text-ink-muted">
                        enquiries
                      </p>
                    </div>
                    <Link
                      href={`/properties/${l.slug}`}
                      target="_blank"
                      aria-label={`View ${l.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink-muted transition-colors hover:border-gold-ink hover:text-ink"
                    >
                      <ExternalLink size={13} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}

