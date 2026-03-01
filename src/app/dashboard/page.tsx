import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getDashboardStats } from "../../actions/listing";
import { Building2, Users, Eye, Plus, ArrowRight, Clock } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const stats = await getDashboardStats();
  if (!stats) redirect("/sign-in");

  const {
    totalListings, activeListings, pendingCount,
    leadCount, trialDaysLeft, onTrial,
  } = stats;

  const statCards = [
    { label: "Total listings",  value: totalListings,  Icon: Building2, color: "#C9A84C" },
    { label: "Active listings", value: activeListings, Icon: Eye,       color: "#4CAF7C" },
    { label: "Pending review",  value: pendingCount,   Icon: Clock,     color: "#E2A84C" },
    { label: "Total leads",     value: leadCount,      Icon: Users,     color: "#7C9EE2" },
  ];

  return (
    <div className="max-w-[1100px] mx-auto">

      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-[32px] font-light text-[#F0EDE6] leading-tight mb-1">Dashboard</h1>
          <p className="font-sans text-[13px] text-[#5A5750]">
            {new Date().toLocaleDateString("en-KE", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </div>
        <Link href="/dashboard/listings/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-[5px] no-underline
                     bg-[#C9A84C] text-[#0F0F0F] font-sans text-[13px] font-semibold
                     hover:bg-[#E2C47A] transition-colors duration-200 cursor-pointer">
          <Plus size={14} strokeWidth={2.5} /> Add listing
        </Link>
      </div>

      {/* Trial banner */}
      {onTrial && trialDaysLeft !== null && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-[6px] mb-6 flex-wrap"
          style={{ backgroundColor: "rgba(201,168,76,0.07)", border: "1px solid rgba(201,168,76,0.18)" }}>
          <div className="flex items-center gap-3">
            <span className="text-[20px]">⏳</span>
            <div>
              <p className="font-sans text-[13px] font-medium text-[#F0EDE6]">
                {trialDaysLeft > 0
                  ? `${trialDaysLeft} day${trialDaysLeft !== 1 ? "s" : ""} left on your free trial`
                  : "Your free trial has ended"}
              </p>
              <p className="font-sans text-[12px] text-[#8A8680]">
                Upgrade to keep listing properties after the trial period.
              </p>
            </div>
          </div>
          <Link href="/dashboard/subscription"
            className="flex items-center gap-1.5 font-sans text-[12px] font-medium text-[#C9A84C]
                       no-underline hover:text-[#E2C47A] transition-colors shrink-0 cursor-pointer">
            View plans <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, Icon, color }) => (
          <div key={label} className="bg-[#141414] border border-white/[0.06] rounded-[8px] p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="font-sans text-[11px] tracking-[0.06em] uppercase text-[#5A5750]">{label}</span>
              <div className="w-7 h-7 rounded-[4px] flex items-center justify-center"
                style={{ backgroundColor: `${color}15` }}>
                <Icon size={14} strokeWidth={1.5} style={{ color }} />
              </div>
            </div>
            <p className="font-serif text-[36px] font-light leading-none" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { href: "/dashboard/listings/new", title: "Add a listing",  desc: "Upload a new property — goes live after admin review.", Icon: Plus,      cta: "Start listing"    },
          { href: "/dashboard/leads",         title: "View leads",     desc: `${leadCount} lead${leadCount !== 1 ? "s" : ""} waiting for a response.`, Icon: Users, cta: "See leads" },
          { href: "/dashboard/listings",      title: "My listings",    desc: `${activeListings} active · ${pendingCount} pending review.`, Icon: Building2, cta: "Manage listings" },
        ].map(({ href, title, desc, Icon, cta }) => (
          <Link key={href} href={href}
            className="group flex flex-col justify-between p-5 rounded-[8px] no-underline
                       bg-[#141414] border border-white/[0.06]
                       hover:border-[rgba(201,168,76,0.2)] hover:bg-[#181818]
                       transition-all duration-200 cursor-pointer min-h-[130px]">
            <div>
              <Icon size={18} strokeWidth={1.5}
                className="text-[#5A5750] mb-3 group-hover:text-[#C9A84C] transition-colors duration-200" />
              <p className="font-sans text-[13px] font-medium text-[#F0EDE6] mb-1">{title}</p>
              <p className="font-sans text-[12px] text-[#5A5750] leading-relaxed">{desc}</p>
            </div>
            <div className="flex items-center gap-1 font-sans text-[12px] text-[#5A5750]
                            group-hover:text-[#C9A84C] transition-colors duration-200 mt-3">
              {cta} <ArrowRight size={11} className="ml-0.5" />
            </div>
          </Link>
        ))}
      </div>

    </div>
  );
}

