"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { AlertCircle, X } from "lucide-react";

export default function ReportButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  async function submit() {
    setError("");
    if (!reason || reason.trim().length < 3) {
      setError("Please provide a short reason.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, reason: reason.trim(), message: message.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to submit report");
        setLoading(false);
        return;
      }
      setOk(true);
      setLoading(false);
    } catch {
      setError("Unexpected error");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2.5 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-line bg-paper text-xs font-medium text-ink-muted transition-colors hover:border-gold-ink hover:text-ink"
      >
        <AlertCircle size={14} className="text-gold-ink" />
        Report listing
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-ink/5 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-line bg-paper p-6 text-ink shadow-lift">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-normal text-ink">
                  Report this listing
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Let us know why this listing should be reviewed.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close report modal"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <Input
                placeholder="Short reason (e.g. Fraud, Inaccurate info)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="border-line bg-surface text-ink placeholder:text-ink-muted"
              />
              <Textarea
                placeholder="Optional details"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border-line bg-surface text-ink placeholder:text-ink-muted"
              />
              {error && <p className="text-xs font-medium text-red-600">{error}</p>}
              {ok && (
                <p className="text-xs font-medium text-emerald-700">
                  Report submitted — thank you.
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="border-line bg-surface text-ink hover:bg-paper"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={submit}
                disabled={loading || ok}
                className="bg-gold font-semibold text-ink hover:bg-gold-light"
              >
                {loading ? "Sending…" : "Submit report"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

