"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaymentRow {
  id: string;
  amount: number;
  status: string;
  type: string | null;
  reference: string | null;
  createdAt: Date | string;
  user: { id: string; name: string | null; email: string; image: string | null };
  listing: { id: string; title: string } | null;
}

interface Props {
  payments: PaymentRow[];
  total: number;
  page: number;
  take: number;
  q: string;
  status: string;
  countMap: Record<string, number>;
}

const STATUS_STYLES: Record<string, string> = {
  success: "text-green-400 bg-green-400/10",
  failed: "text-red-400 bg-red-400/10",
  pending: "text-yellow-400 bg-yellow-400/10",
};

const STATUSES = ["ALL", "success", "pending", "failed"];

export function AdminPaymentsTable({
  payments,
  total,
  page,
  take,
  q,
  status,
  countMap,
}: Props) {
  const router = useRouter();
  const path = usePathname();
  const totalPages = Math.ceil(total / take);
  const skip = (page - 1) * take;

  function pushParams(params: Record<string, string>) {
    const sp = new URLSearchParams({ status, q, page: String(page), ...params });
    router.push(`${path}?${sp.toString()}`);
  }

  return (
    <div className="w-full space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg p-1" style={{ background: "#161616" }}>
          {STATUSES.map((s) => (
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
              {s.charAt(0).toUpperCase() + s.slice(1)}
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
            placeholder="Search reference, agent…"
            onKeyDown={(e) =>
              e.key === "Enter" &&
              pushParams({ q: (e.target as HTMLInputElement).value, page: "1" })
            }
            className="h-9 w-64 rounded-lg pl-8 pr-4 text-xs outline-none"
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
        {payments.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#5A5750" }}>
            No payments found.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {["Agent", "Listing", "Amount", "Type", "Status", "Reference", "Date"].map(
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
              {payments.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-white/[0.02]">
                  {/* Agent */}
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium" style={{ color: "#F0EDE6" }}>
                      {p.user.name ?? "—"}
                    </p>
                    <p className="text-[11px]" style={{ color: "#5A5750" }}>
                      {p.user.email}
                    </p>
                  </td>

                  {/* Listing */}
                  <td className="px-4 py-3">
                    {p.listing ? (
                      <Link
                        href={`/admin/listings/${p.listing.id}`}
                        className="block max-w-[180px] truncate text-xs hover:underline"
                        style={{ color: "#8A8680" }}
                      >
                        {p.listing.title}
                      </Link>
                    ) : (
                      <span className="text-xs" style={{ color: "#5A5750" }}>
                        —
                      </span>
                    )}
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-medium tabular-nums"
                      style={{ color: "#F0EDE6" }}
                    >
                      KES {Number(p.amount).toLocaleString()}
                    </span>
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3">
                    <span
                      className="rounded px-2 py-1 font-mono text-[11px]"
                      style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}
                    >
                      {p.type ?? "—"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded px-2 py-1 text-[11px] font-medium",
                        STATUS_STYLES[p.status] ?? "bg-white/5 text-[#8A8680]",
                      )}
                    >
                      {p.status}
                    </span>
                  </td>

                  {/* Reference */}
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px]" style={{ color: "#5A5750" }}>
                      {p.reference ?? "—"}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 text-xs" style={{ color: "#5A5750" }}>
                    {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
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
    </div>
  );
}
