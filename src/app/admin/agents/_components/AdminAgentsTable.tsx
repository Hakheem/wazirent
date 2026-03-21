"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldOff,
  ShieldCheck,
  Eye,
  Loader2,
} from "lucide-react";
import { suspendAgent, reinstateAgent } from "@/actions/admin";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Agent {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  phone: string | null;
  agencyName: string | null;
  isActive: boolean;
  createdAt: Date;
  _count: { listings: number; leads: number };
}

interface Props {
  agents: Agent[];
  total: number;
  page: number;
  take: number;
  q: string;
  status: string;
  activeCount: number;
  suspendedCount: number;
}

const TABS = ["ALL", "ACTIVE", "SUSPENDED"] as const;

export function AdminAgentsTable({
  agents,
  total,
  page,
  take,
  q,
  status,
  activeCount,
  suspendedCount,
}: Props) {
  const router = useRouter();
  const path = usePathname();
  const [pending, startTransition] = useTransition();
  const [actionId, setActionId] = useState<string | null>(null);

  function pushParams(params: Record<string, string>) {
    const sp = new URLSearchParams({ status, q, page: String(page), ...params });
    router.push(`${path}?${sp.toString()}`);
  }

  function handleAction(id: string, fn: (id: string) => Promise<{ ok: boolean; error?: string }>, msg: string) {
    setActionId(id);
    startTransition(async () => {
      const res = await fn(id);
      if (res.ok) toast.success(msg);
      else toast.error(res.error ?? "Action failed.");
      setActionId(null);
    });
  }

  const totalPages = Math.ceil(total / take);
  const skip = (page - 1) * take;

  const countMap: Record<string, number> = {
    ALL: activeCount + suspendedCount,
    ACTIVE: activeCount,
    SUSPENDED: suspendedCount,
  };

  return (
    <div className="space-y-4">
      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: "#161616" }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => pushParams({ status: t, page: "1" })}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5",
                status === t ? "text-[#C9A84C] bg-[#C9A84C]/10" : "text-[#5A5750] hover:text-[#8A8680]"
              )}
            >
              {t}
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full"
                style={{ background: status === t ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.05)" }}
              >
                {countMap[t]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#5A5750" }} />
          <input
            defaultValue={q}
            placeholder="Search name, email, agency…"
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
        {agents.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#5A5750" }}>
            No agents found.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                {["Agent", "Agency", "Listings", "Leads", "Status", "Joined", "Actions"].map((h) => (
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
              {agents.map((a) => (
                <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                  {/* Agent */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-xs font-medium"
                        style={{ background: "rgba(201,168,76,0.12)", color: "#C9A84C" }}
                      >
                        {a.image ? (
                          <img src={a.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          (a.name ?? a.email).charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-xs" style={{ color: "#F0EDE6" }}>
                          {a.name ?? "—"}
                        </p>
                        <p className="text-[11px]" style={{ color: "#5A5750" }}>
                          {a.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Agency */}
                  <td className="px-4 py-3 text-xs" style={{ color: "#8A8680" }}>
                    {a.agencyName ?? <span style={{ color: "#5A5750" }}>—</span>}
                  </td>

                  {/* Listings */}
                  <td className="px-4 py-3 text-xs tabular-nums" style={{ color: "#8A8680" }}>
                    {a._count.listings}
                  </td>

                  {/* Leads */}
                  <td className="px-4 py-3 text-xs tabular-nums" style={{ color: "#8A8680" }}>
                    {a._count.leads}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[11px] px-2 py-1 rounded font-medium",
                        a.isActive
                          ? "text-green-400 bg-green-400/10"
                          : "text-red-400 bg-red-400/10"
                      )}
                    >
                      {a.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>

                  {/* Joined */}
                  <td className="px-4 py-3 text-xs" style={{ color: "#5A5750" }}>
                    {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {a.isActive ? (
                        <button
                          onClick={() =>
                            handleAction(a.id, suspendAgent, "Agent suspended.")
                          }
                          disabled={pending && actionId === a.id}
                          className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                          title="Suspend"
                        >
                          {pending && actionId === a.id ? (
                            <Loader2 size={14} className="animate-spin" style={{ color: "#F87171" }} />
                          ) : (
                            <ShieldOff size={14} className="text-red-400" />
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            handleAction(a.id, reinstateAgent, "Agent reinstated.")
                          }
                          disabled={pending && actionId === a.id}
                          className="p-1.5 rounded-lg transition-colors hover:bg-green-500/10"
                          title="Reinstate"
                        >
                          {pending && actionId === a.id ? (
                            <Loader2 size={14} className="animate-spin" style={{ color: "#34D399" }} />
                          ) : (
                            <ShieldCheck size={14} className="text-green-400" />
                          )}
                        </button>
                      )}
                      <a
                        href={`/admin/agents/${a.id}`}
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
    </div>
  );
}
