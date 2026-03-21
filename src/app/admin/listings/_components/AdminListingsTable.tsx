"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle2, XCircle, Eye, Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { approveListing, rejectListing } from "@/actions/admin";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Skeleton } from "../../_components/DashboardSkeleton";

interface Listing {
  id: string;
  title: string;
  city: string;
  county: string;
  type: string;
  status: string;
  price: number;
  createdAt: Date;
  images: string[];
  agent: { id: string; name: string; email: string; image: string | null };
  _count: { leads: number };
}

interface Props {
  listings: Listing[];
  total: number;
  page: number;
  take: number;
  status: string;
  q: string;
  countMap: Record<string, number>;
  statuses: string[];
  isLoading?: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING:  "text-yellow-400 bg-yellow-400/10",
  ACTIVE:   "text-green-400 bg-green-400/10",
  REJECTED: "text-red-400 bg-red-400/10",
  ARCHIVED: "text-[#5A5750] bg-white/5",
};

export function AdminListingsTable({
  listings,
  total,
  page,
  take,
  status,
  q,
  countMap,
  statuses,
  isLoading = false,
}: Props) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const skip = (page - 1) * take;

  function pushParams(params: Record<string, string>) {
    const sp = new URLSearchParams({ status, q, page: String(page), ...params });
    router.push(`${path}?${sp.toString()}`);
  }

  async function handleApprove(id: string) {
    setActionId(id);
    startTransition(async () => {
      const res = await approveListing(id);
      if (res.ok) toast.success("Listing approved and live.");
      else toast.error(res.error);
      setActionId(null);
    });
  }

  async function handleReject(id: string) {
    if (!rejectNote.trim()) { toast.error("Please add a rejection note."); return; }
    setActionId(id);
    startTransition(async () => {
      const res = await rejectListing(id, rejectNote);
      if (res.ok) { toast.success("Listing rejected."); setRejectId(null); setRejectNote(""); }
      else toast.error(res.error);
      setActionId(null);
    });
  }

  const totalPages = Math.ceil(total / take);

  return (
    <div className="space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: "#161616" }}>
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => pushParams({ status: s, page: "1" })}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5",
                status === s ? "text-[#C9A84C] bg-[#C9A84C]/10" : "text-[#5A5750] hover:text-[#8A8680]"
              )}
            >
              {s}
              {s !== "ALL" && countMap[s] ? (
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded-full"
                  style={{
                    background: status === s ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.05)",
                  }}
                >
                  {countMap[s]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#5A5750" }} />
          <input
            defaultValue={q}
            placeholder="Search title, city, agent…"
            onKeyDown={(e) =>
              e.key === "Enter" &&
              pushParams({ q: (e.target as HTMLInputElement).value, page: "1" })
            }
            className="h-9 pl-8 pr-4 rounded-lg text-xs outline-none w-64"
            style={{
              background: "#161616",
              border: "1px solid rgba(255,255,255,0.06)",
              color: "#F0EDE6",
            }}
          />
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        {isLoading ? (
          /* ── Skeleton rows ── */
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {["Listing", "Agent", "Type", "Status", "Leads", "Submitted", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">
                    <Skeleton className="h-3 w-14" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "rgba(255,255,255,0.03)" }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-3 w-36" />
                        <Skeleton className="h-2.5 w-24" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 space-y-1.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-2.5 w-32" />
                  </td>
                  <td className="px-4 py-3"><Skeleton className="h-6 w-20 rounded" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-6 w-16 rounded" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3 w-6" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3 w-20" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-7 w-16 rounded-lg" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : listings.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#5A5750" }}>
            No listings found.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {["Listing", "Agent", "Type", "Status", "Leads", "Submitted", "Actions"].map((h) => (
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
              {listings.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.02] transition-colors">
                  {/* Listing */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg overflow-hidden shrink-0"
                        style={{ background: "#2A2A2A" }}
                      >
                        {l.images[0] && (
                          <img src={l.images[0]} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div>
                        <p
                          className="font-medium text-xs leading-snug max-w-[180px] truncate"
                          style={{ color: "#F0EDE6" }}
                        >
                          {l.title}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: "#5A5750" }}>
                          {l.city}, {l.county}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Agent */}
                  <td className="px-4 py-3">
                    <p className="text-xs" style={{ color: "#F0EDE6" }}>{l.agent.name}</p>
                    <p className="text-[11px]" style={{ color: "#5A5750" }}>{l.agent.email}</p>
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3">
                    <span
                      className="text-[11px] px-2 py-1 rounded font-mono"
                      style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}
                    >
                      {l.type.replace(/_/g, " ")}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[11px] px-2 py-1 rounded font-medium",
                        STATUS_STYLES[l.status] ?? "text-[#8A8680]"
                      )}
                    >
                      {l.status}
                    </span>
                  </td>

                  {/* Leads */}
                  <td className="px-4 py-3 text-xs tabular-nums" style={{ color: "#8A8680" }}>
                    {l._count.leads}
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 text-xs" style={{ color: "#5A5750" }}>
                    {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {l.status === "PENDING" && (
                        <>
                          <button
                            onClick={() => handleApprove(l.id)}
                            disabled={pending && actionId === l.id}
                            className="p-1.5 rounded-lg transition-colors hover:bg-green-500/10"
                            title="Approve"
                          >
                            {pending && actionId === l.id ? (
                              <Loader2 size={14} className="animate-spin text-green-400" />
                            ) : (
                              <CheckCircle2 size={14} className="text-green-400" />
                            )}
                          </button>
                          <button
                            onClick={() => setRejectId(l.id)}
                            className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                            title="Reject"
                          >
                            <XCircle size={14} className="text-red-400" />
                          </button>
                        </>
                      )}
                      <a
                        href={`/admin/listings/${l.id}`}
                        className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                        title="View detail"
                      >
                        <Eye size={14} style={{ color: "#5A5750" }} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs" style={{ color: "#5A5750" }}>
          <span>
            Showing {Math.min(skip + 1, total)}–{Math.min(page * take, total)} of {total}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => pushParams({ page: String(page - 1) })}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => pushParams({ page: String(page + 1) })}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            className="rounded-2xl w-full max-w-md p-6 space-y-4"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <h2 className="font-serif text-lg" style={{ color: "#F0EDE6" }}>Reject listing</h2>
            <p className="text-xs" style={{ color: "#8A8680" }}>
              Provide a reason — the agent will see this note.
            </p>
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g. Photos are too blurry. Please re-upload clearer images."
              rows={4}
              className="w-full rounded-lg p-3 text-sm resize-none outline-none"
              style={{
                background: "#0F0F0F",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#F0EDE6",
              }}
            />
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => { setRejectId(null); setRejectNote(""); }}
                className="flex-1 h-10 rounded-lg text-sm border"
                style={{ borderColor: "rgba(255,255,255,0.08)", color: "#8A8680" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(rejectId)}
                disabled={pending}
                className="flex-1 h-10 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                style={{ background: "rgba(239,68,68,0.15)", color: "#F87171" }}
              >
                {pending ? <Loader2 size={14} className="animate-spin" /> : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

