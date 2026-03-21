"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { Star, StarOff, Plus, Search, Loader2 } from "lucide-react";
import { setListingFeatured, removeListingFeatured } from "@/actions/admin";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Listing {
  id: string;
  title: string;
  city: string;
  county: string;
  images: string[];
  featuredUntil: Date | null;
  agent: { name: string | null; email: string };
}

interface Props {
  active: Listing[];
  expired: Listing[];
  eligible: Listing[];
  tab: string;
  q: string;
}

const DURATION_OPTIONS = [
  { label: "7 days",  days: 7  },
  { label: "14 days", days: 14 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const TABS = ["active", "expired", "eligible"] as const;

export function FeaturedManager({ active, expired, eligible, tab, q }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const [actionId, setActionId] = useState<string | null>(null);
  const [setFeatureId, setSetFeatureId] = useState<string | null>(null);
  const [days, setDays] = useState(30);

  function pushParams(params: Record<string, string>) {
    const sp = new URLSearchParams({ tab, q, ...params });
    router.push(`${path}?${sp.toString()}`);
  }

  function handleRemove(id: string) {
    setActionId(id);
    startTransition(async () => {
      const res = await removeListingFeatured(id);
      if (res.ok) toast.success("Featured status removed.");
      else toast.error(res.error ?? "Failed.");
      setActionId(null);
    });
  }

  function handleSet(id: string) {
    setActionId(id);
    startTransition(async () => {
      const res = await setListingFeatured(id, days);
      if (res.ok) {
        toast.success(`Featured for ${days} days.`);
        setSetFeatureId(null);
      } else {
        toast.error(res.error ?? "Failed.");
      }
      setActionId(null);
    });
  }

  const lists: Record<string, Listing[]> = { active, expired, eligible };
  const current = lists[tab] ?? active;

  return (
    <div className="space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: "#161616" }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => pushParams({ tab: t })}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize",
                tab === t
                  ? "text-[#C9A84C] bg-[#C9A84C]/10"
                  : "text-[#5A5750] hover:text-[#8A8680]"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#5A5750" }} />
          <input
            defaultValue={q}
            placeholder="Search listings…"
            onKeyDown={(e) =>
              e.key === "Enter" &&
              pushParams({ q: (e.target as HTMLInputElement).value })
            }
            className="h-9 pl-8 pr-4 rounded-lg text-xs outline-none w-56"
            style={{
              background: "#161616",
              border: "1px solid rgba(255,255,255,0.06)",
              color: "#F0EDE6",
            }}
          />
        </div>
      </div>

      {/* Listings */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        {current.length === 0 ? (
          <div className="py-14 text-center text-sm" style={{ color: "#5A5750" }}>
            {tab === "active"   && "No currently featured listings."}
            {tab === "expired"  && "No expired featured listings."}
            {tab === "eligible" && "No eligible listings found."}
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {current.map((l) => (
              <div key={l.id}>
                <div className="px-5 py-4 flex items-center gap-4">
                  {/* Thumb */}
                  <div
                    className="w-10 h-10 rounded-lg overflow-hidden shrink-0"
                    style={{ background: "#2A2A2A" }}
                  >
                    {l.images[0] && (
                      <img src={l.images[0]} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: "#F0EDE6" }}>
                      {l.title}
                    </p>
                    <p className="text-[11px] mt-0.5" style={{ color: "#5A5750" }}>
                      {l.city}, {l.county} · {l.agent.name}
                    </p>
                  </div>

                  {/* Featured until */}
                  {l.featuredUntil && (
                    <div className="text-right shrink-0">
                      <p className="text-[11px]" style={{ color: "#C9A84C" }}>
                        <Star size={10} className="inline mr-1" />
                        Until {format(new Date(l.featuredUntil), "PP")}
                      </p>
                      <p className="text-[10px]" style={{ color: "#5A5750" }}>
                        {formatDistanceToNow(new Date(l.featuredUntil), { addSuffix: true })}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {(tab === "active" || tab === "expired") && (
                      <>
                        <button
                          onClick={() =>
                            setSetFeatureId(setFeatureId === l.id ? null : l.id)
                          }
                          className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-[11px] font-medium transition-colors"
                          style={{ background: "rgba(201,168,76,0.1)", color: "#C9A84C" }}
                        >
                          <Plus size={12} />
                          Extend
                        </button>
                        <button
                          onClick={() => handleRemove(l.id)}
                          disabled={pending && actionId === l.id}
                          className="p-2 rounded-lg transition-colors hover:bg-red-500/10"
                          title="Remove featured"
                        >
                          {pending && actionId === l.id ? (
                            <Loader2 size={13} className="animate-spin" style={{ color: "#F87171" }} />
                          ) : (
                            <StarOff size={13} className="text-red-400" />
                          )}
                        </button>
                      </>
                    )}

                    {tab === "eligible" && (
                      <button
                        onClick={() =>
                          setSetFeatureId(setFeatureId === l.id ? null : l.id)
                        }
                        className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-[11px] font-medium"
                        style={{ background: "rgba(201,168,76,0.1)", color: "#C9A84C" }}
                      >
                        <Star size={12} />
                        Feature
                      </button>
                    )}
                  </div>
                </div>

                {/* Duration picker */}
                {setFeatureId === l.id && (
                  <div
                    className="px-5 pb-4 flex items-center gap-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <p className="text-[11px]" style={{ color: "#5A5750" }}>Duration:</p>
                    {DURATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.days}
                        onClick={() => setDays(opt.days)}
                        className={cn(
                          "text-[11px] px-3 py-1.5 rounded-lg font-medium transition-colors",
                          days === opt.days
                            ? "text-[#C9A84C] bg-[#C9A84C]/10"
                            : "text-[#5A5750] hover:text-[#8A8680]"
                        )}
                        style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      onClick={() => handleSet(l.id)}
                      disabled={pending && actionId === l.id}
                      className="ml-auto flex items-center gap-1.5 px-4 h-8 rounded-lg text-[11px] font-medium"
                      style={{ background: "#C9A84C", color: "#0F0F0F" }}
                    >
                      {pending && actionId === l.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        "Confirm"
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

