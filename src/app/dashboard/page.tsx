import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/actions/listing";
import { Building2, Users, Eye, Plus, ArrowRight, Clock } from "lucide-react";
import { ListingsBreakdownChart } from "./_components/ListingsBreakdownChart";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const stats = await getDashboardStats();
  if (!stats) redirect("/sign-in");

  const {
    totalListings,
    activeListings,
    pendingCount,
    leadCount,
    trialDaysLeft,
    onTrial,
  } = stats;

  const statCards = [
    {
      label: "Total listings",
      value: totalListings,
      Icon: Building2,
      badgeClass: "bg-gold-soft text-gold-ink",
    },
    {
      label: "Active listings",
      value: activeListings,
      Icon: Eye,
      badgeClass: "bg-emerald-600/10 text-emerald-700",
    },
    {
      label: "Pending review",
      value: pendingCount,
      Icon: Clock,
      badgeClass: "bg-amber-600/10 text-amber-800",
    },
    {
      label: "Total leads",
      value: leadCount,
      Icon: Users,
      badgeClass: "bg-sky-600/10 text-sky-700",
    },
  ];

  const chartData = [
    { label: "Total", count: totalListings, fill: "#C9A84C" },
    { label: "Active", count: activeListings, fill: "#059669" },
    { label: "Pending", count: pendingCount, fill: "#D97706" },
    { label: "Leads", count: leadCount, fill: "#0284C7" },
  ];

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] font-normal leading-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-1 font-sans text-[13px] text-ink-muted">
            {new Date().toLocaleDateString("en-KE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <Link
          href="/dashboard/listings/new"
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-gold px-4 py-2.5 font-sans text-[13px] font-semibold text-ink no-underline transition-colors hover:bg-gold-light"
        >
          <Plus size={14} strokeWidth={2.5} /> Add listing
        </Link>
      </div>

      {/* Trial banner */}
      {onTrial && trialDaysLeft !== null && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold-line bg-gold-soft/50 p-4">
          <div>
            <p className="font-sans text-[13px] font-semibold text-ink">
              {trialDaysLeft > 0
                ? `${trialDaysLeft} day${trialDaysLeft !== 1 ? "s" : ""} left on your free trial`
                : "Your free trial has ended"}
            </p>
            <p className="font-sans text-[12px] text-ink-muted">
              Upgrade to keep listing properties after the trial period.
            </p>
          </div>
          <Link
            href="/dashboard/subscription"
            className="flex shrink-0 cursor-pointer items-center gap-1.5 font-sans text-[12px] font-semibold text-gold-ink no-underline transition-colors hover:text-ink"
          >
            View plans <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ label, value, Icon, badgeClass }) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-surface p-5 shadow-card"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-sans text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                {label}
              </span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${badgeClass}`}>
                <Icon size={15} strokeWidth={1.7} />
              </div>
            </div>
            <p className="font-serif text-[36px] font-normal leading-none text-ink">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-normal text-ink">Portfolio snapshot</h2>
              <p className="text-xs text-ink-muted">
                Listings status and incoming leads at a glance
              </p>
            </div>
          </div>
          <ListingsBreakdownChart data={chartData} />
        </div>

        <div className="flex flex-col gap-3">
          {[
            {
              href: "/dashboard/listings/new",
              title: "Add a listing",
              desc: "Upload a new property for review.",
              Icon: Plus,
              cta: "Start listing",
            },
            {
              href: "/dashboard/leads",
              title: "View leads",
              desc: `${leadCount} lead${leadCount !== 1 ? "s" : ""} waiting for a response.`,
              Icon: Users,
              cta: "See leads",
            },
            {
              href: "/dashboard/payments",
              title: "Payments & billing",
              desc: "Check Paystack receipts and plan status.",
              Icon: Building2,
              cta: "Open payments",
            },
          ].map(({ href, title, desc, Icon, cta }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-1 flex-col justify-between rounded-2xl border border-line bg-surface p-4 no-underline shadow-card transition-all hover:border-gold-line"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-ink-muted transition-colors group-hover:bg-gold-soft group-hover:text-gold-ink">
                  <Icon size={16} strokeWidth={1.7} />
                </div>
                <div>
                  <p className="font-sans text-[13px] font-semibold text-ink">{title}</p>
                  <p className="mt-0.5 font-sans text-[12px] text-ink-muted">{desc}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 font-sans text-[12px] font-medium text-gold-ink">
                {cta} <ArrowRight size={11} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
