"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { Star, StarOff, Plus, Search, Loader2 } from "lucide-react";
import { setListingFeatured, removeListingFeatured } from "@/actions/admin";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface FeaturedListingItem {
  id: string;
  title: string;
  city: string;
  county: string;
  status: string;
  images: string[];
  featuredUntil: string | null;
  agent: { name: string | null; email: string };
}

interface Props {
  active: FeaturedListingItem[];
  expired: FeaturedListingItem[];
  eligible: FeaturedListingItem[];
  counts: {
    active: number;
    expired: number;
    eligible: number;
  };
  tab: string;
  q: string;
}

const DURATION_OPTIONS = [
  { label: "7 days", days: 7 },
  { label: "14 days", days: 14 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const TABS = ["active", "expired", "eligible"] as const;

export function FeaturedManager({
  active,
  expired,
  eligible,
  counts,
  tab,
  q,
}: Props) {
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
      if (res.ok) {
        toast.success("Featured status removed.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Failed.");
      }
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
        router.refresh();
      } else {
        toast.error(res.error ?? "Failed.");
      }
      setActionId(null);
    });
  }

  const lists: Record<string, FeaturedListingItem[]> = { active, expired, eligible };
  const current = lists[tab] ?? active;

  return (
    <div className="w-full space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg p-1" style={{ background: "#161616" }}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => pushParams({ tab: t })}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                tab === t
                  ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                  : "text-[#5A5750] hover:text-[#8A8680]",
              )}
            >
              {t}
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] tabular-nums"
                style={{
                  background: tab === t ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.05)",
                }}
              >
                {counts[t]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            size={13}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "#5A5750" }}
          />
          <input
            defaultValue={q}
            placeholder="Search listings…"
            onKeyDown={(e) =>
              e.key === "Enter" &&
              pushParams({ q: (e.target as HTMLInputElement).value })
            }
            className="h-9 w-full rounded-lg pl-8 pr-4 text-xs outline-none sm:w-64"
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
        className="w-full overflow-hidden rounded-xl border"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        {current.length === 0 ? (
          <div className="py-14 text-center text-sm" style={{ color: "#5A5750" }}>
            {tab === "active" && "No currently featured listings."}
            {tab === "expired" && "No expired featured listings."}
            {tab === "eligible" && "No eligible listings found."}
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            {current.map((l) => (
              <div key={l.id}>
                <div className="flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap">
                  {/* Thumb */}
                  <div
                    className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg"
                    style={{ background: "#2A2A2A" }}
                  >
                    {l.images[0] && (
                      <Image
                        src={l.images[0]}
                        alt={l.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-medium" style={{ color: "#F0EDE6" }}>
                        {l.title}
                      </p>
                      {l.status !== "ACTIVE" && (
                        <span className="rounded bg-yellow-400/10 px-1.5 py-0.5 text-[10px] text-yellow-400">
                          {l.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px]" style={{ color: "#5A5750" }}>
                      {l.city}, {l.county} · {l.agent.name ?? l.agent.email}
                    </p>
                  </div>

                  {/* Featured until */}
                  {l.featuredUntil && (
                    <div className="shrink-0 text-right">
                      <p className="text-[11px]" style={{ color: "#C9A84C" }}>
                        <Star size={10} className="mr-1 inline" />
                        Until {format(new Date(l.featuredUntil), "PP")}
                      </p>
                      <p className="text-[10px]" style={{ color: "#5A5750" }}>
                        {formatDistanceToNow(new Date(l.featuredUntil), { addSuffix: true })}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    {(tab === "active" || tab === "expired") && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setSetFeatureId(setFeatureId === l.id ? null : l.id)
                          }
                          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[11px] font-medium transition-colors"
                          style={{ background: "rgba(201,168,76,0.1)", color: "#C9A84C" }}
                        >
                          <Plus size={12} />
                          Extend
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(l.id)}
                          disabled={pending && actionId === l.id}
                          className="cursor-pointer rounded-lg p-2 transition-colors hover:bg-red-500/10"
                          title="Remove featured"
                        >
                          {pending && actionId === l.id ? (
                            <Loader2
                              size={13}
                              className="animate-spin"
                              style={{ color: "#F87171" }}
                            />
                          ) : (
                            <StarOff size={13} className="text-red-400" />
                          )}
                        </button>
                      </>
                    )}

                    {tab === "eligible" && (
                      <button
                        type="button"
                        onClick={() =>
                          setSetFeatureId(setFeatureId === l.id ? null : l.id)
                        }
                        className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[11px] font-medium"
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
                    className="flex flex-wrap items-center gap-2 px-5 pb-4 pt-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <p className="mr-1 text-[11px]" style={{ color: "#5A5750" }}>
                      Duration:
                    </p>
                    {DURATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.days}
                        type="button"
                        onClick={() => setDays(opt.days)}
                        className={cn(
                          "cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors",
                          days === opt.days
                            ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                            : "text-[#5A5750] hover:text-[#8A8680]",
                        )}
                        style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleSet(l.id)}
                      disabled={pending && actionId === l.id}
                      className="ml-auto flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-[11px] font-medium"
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
