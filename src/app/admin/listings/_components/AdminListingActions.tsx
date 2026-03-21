"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, ArchiveX, Loader2 } from "lucide-react";
import { approveListing, rejectListing, forceArchiveListing } from "@/actions/admin";
import { toast } from "sonner";

interface Props {
  listing: { id: string; status: string; rejectionNote: string | null };
}

export function AdminListingActions({ listing }: Props) {
  const router = useRouter(); 
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [showReject, setShowReject] = useState(false);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    startTransition(async () => {
      const res = await fn();
      if (res.ok) { toast.success("Done."); router.refresh(); }
      else toast.error(res.error ?? "Action failed.");
    });
  };

  return (
    <div className="rounded-xl p-6 border space-y-4" style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}>
      <h2 className="text-xs uppercase tracking-widest" style={{ color: "#5A5750" }}>Admin Actions</h2>

      <div className="flex flex-wrap gap-3">
        {listing.status !== "ACTIVE" && (
          <button
            onClick={() => run(() => approveListing(listing.id))}
            disabled={pending}
            className="flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium transition-colors"
            style={{ background: "rgba(52,211,153,0.12)", color: "#34D399" }}
          >
            {pending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            Approve & Publish
          </button>
        )}

        {listing.status !== "REJECTED" && (
          <button
            onClick={() => setShowReject((v) => !v)}
            className="flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium transition-colors"
            style={{ background: "rgba(239,68,68,0.1)", color: "#F87171" }}
          >
            <XCircle size={14} />
            Reject
          </button>
        )}

        {listing.status !== "ARCHIVED" && (
          <button
            onClick={() => run(() => forceArchiveListing(listing.id))}
            disabled={pending}
            className="flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium transition-colors"
            style={{ background: "rgba(255,255,255,0.04)", color: "#8A8680" }}
          >
            <ArchiveX size={14} />
            Force Archive
          </button>
        )}
      </div>

      {showReject && (
        <div className="space-y-3 pt-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Reason visible to the agent…"
            rows={3}
            className="w-full rounded-lg p-3 text-sm resize-none outline-none"
            style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.08)", color: "#F0EDE6" }}
          />
          <div className="flex gap-2">
            <button onClick={() => setShowReject(false)} className="flex-1 h-9 rounded-lg text-xs border" style={{ borderColor: "rgba(255,255,255,0.06)", color: "#5A5750" }}>
              Cancel
            </button>
            <button
              onClick={() => {
                if (!note.trim()) { toast.error("Add a rejection note first."); return; }
                run(() => rejectListing(listing.id, note));
                setShowReject(false);
              }}
              disabled={pending}
              className="flex-1 h-9 rounded-lg text-xs font-medium"
              style={{ background: "rgba(239,68,68,0.15)", color: "#F87171" }}
            >
              Confirm Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

