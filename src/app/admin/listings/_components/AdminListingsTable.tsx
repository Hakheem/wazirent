"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle2,
  XCircle,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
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
  createdAt: Date | string;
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
  PENDING: "text-yellow-400 bg-yellow-400/10",
  ACTIVE: "text-green-400 bg-green-400/10",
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

  function handleApprove(id: string) {
    setActionId(id);
    startTransition(async () => {
      const res = await approveListing(id);
      if (res.ok) {
        toast.success("Listing approved and live.");
        router.refresh();
      } else {
        toast.error(res.error);
      }
      setActionId(null);
    });
  }

  function handleReject(id: string) {
    if (!rejectNote.trim()) {
      toast.error("Please add a rejection note.");
      return;
    }
    setActionId(id);
    startTransition(async () => {
      const res = await rejectListing(id, rejectNote);
      if (res.ok) {
        toast.success("Listing rejected.");
        setRejectId(null);
        setRejectNote("");
        router.refresh();
      } else {
        toast.error(res.error);
      }
      setActionId(null);
    });
  }

  const totalPages = Math.ceil(total / take);

  return (
    <div className="w-full space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg p-1" style={{ background: "#161616" }}>
          {statuses.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => pushParams({ status: s, page: "1" })}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                status === s
                  ? "bg-[#C9A84C]/10 text-[#C9A84C]"
                  : "text-[#5A5750] hover:text-[#8A8680]",
              )}
            >
              {s}
              {s !== "ALL" && countMap[s] ? (
                <span
                  className="rounded-full px-1.5 py-0.5 text-[10px]"
                  style={{
                    background:
                      status === s ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.05)",
                  }}
                >
                  {countMap[s]}
                </span>
              ) : null}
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
            placeholder="Search title, city, agent…"
            onKeyDown={(e) =>
              e.key === "Enter" &&
              pushParams({ q: (e.target as HTMLInputElement).value, page: "1" })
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

      {/* Table */}
      <div
        className="overflow-x-auto rounded-xl border"
        style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
      >
        {isLoading ? (
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {["Listing", "Agent", "Type", "Status", "Leads", "Submitted", "Actions"].map(
                  (h) => (
                    <th key={h} className="px-4 py-3 text-left">
                      <Skeleton className="h-3 w-14" />
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "rgba(255,255,255,0.03)" }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-3 w-36" />
                        <Skeleton className="h-2.5 w-24" />
                      </div>
                    </div>
                  </td>
                  <td className="space-y-1.5 px-4 py-3">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-2.5 w-32" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-6 w-20 rounded" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-6 w-16 rounded" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-3 w-6" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-3 w-20" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-7 w-16 rounded-lg" />
                  </td>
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
                {["Listing", "Agent", "Type", "Status", "Leads", "Submitted", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest"
                      style={{ color: "#5A5750" }}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "rgba(255,255,255,0.03)" }}>
              {listings.map((l) => (
                <tr key={l.id} className="transition-colors hover:bg-white/[0.02]">
                  {/* Listing */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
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
                      <div className="min-w-0">
                        <p
                          className="max-w-[220px] truncate text-xs font-medium leading-snug"
                          style={{ color: "#F0EDE6" }}
                        >
                          {l.title}
                        </p>
                        <p className="mt-0.5 text-[11px]" style={{ color: "#5A5750" }}>
                          {l.city}, {l.county}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Agent */}
                  <td className="px-4 py-3">
                    <p className="text-xs" style={{ color: "#F0EDE6" }}>
                      {l.agent.name}
                    </p>
                    <p className="text-[11px]" style={{ color: "#5A5750" }}>
                      {l.agent.email}
                    </p>
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3">
                    <span
                      className="rounded px-2 py-1 font-mono text-[11px]"
                      style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}
                    >
                      {l.type.replace(/_/g, " ")}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded px-2 py-1 text-[11px] font-medium",
                        STATUS_STYLES[l.status] ?? "text-[#8A8680]",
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
                            type="button"
                            onClick={() => handleApprove(l.id)}
                            disabled={pending && actionId === l.id}
                            className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-green-500/10"
                            title="Approve"
                          >
                            {pending && actionId === l.id ? (
                              <Loader2 size={14} className="animate-spin text-green-400" />
                            ) : (
                              <CheckCircle2 size={14} className="text-green-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectId(l.id)}
                            className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-red-500/10"
                            title="Reject"
                          >
                            <XCircle size={14} className="text-red-400" />
                          </button>
                        </>
                      )}
                      <Link
                        href={`/admin/listings/${l.id}`}
                        className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
                        title="View detail"
                      >
                        <Eye size={14} style={{ color: "#5A5750" }} />
                      </Link>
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
              type="button"
              disabled={page <= 1}
              onClick={() => pushParams({ page: String(page - 1) })}
              className="cursor-pointer rounded-lg p-1.5 hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => pushParams({ page: String(page + 1) })}
              className="cursor-pointer rounded-lg p-1.5 hover:bg-white/5 disabled:opacity-30"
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
            className="w-full max-w-md space-y-4 rounded-2xl p-6"
            style={{ background: "#161616", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <h2 className="font-serif text-lg" style={{ color: "#F0EDE6" }}>
              Reject listing
            </h2>
            <p className="text-xs" style={{ color: "#8A8680" }}>
              Provide a reason — the agent will see this note.
            </p>
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g. Photos are too blurry. Please re-upload clearer images."
              rows={4}
              className="w-full resize-none rounded-lg p-3 text-sm outline-none"
              style={{
                background: "#0F0F0F",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#F0EDE6",
              }}
            />
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setRejectId(null);
                  setRejectNote("");
                }}
                className="h-10 flex-1 cursor-pointer rounded-lg border text-sm"
                style={{ borderColor: "rgba(255,255,255,0.08)", color: "#8A8680" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleReject(rejectId)}
                disabled={pending}
                className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium"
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
