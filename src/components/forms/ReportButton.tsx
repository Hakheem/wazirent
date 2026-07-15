"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { AlertCircle } from "lucide-react";

export default function ReportButton({ listingId }: { listingId: string }) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [ok, setOk] = useState(false);

    async function submit() {
        setError("");
        if (!reason || reason.length < 3) return setError("Please provide a short reason.");
        setLoading(true);
        try {
            const res = await fetch("/api/report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ listingId, reason, message }),
            });
            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Failed to submit report");
                setLoading(false);
                return;
            }
            setOk(true);
            setLoading(false);
        } catch (err) {
            setError("Unexpected error");
            setLoading(false);
        }
    }

    return (
        <div>
            <Button variant="ghost" onClick={() => setOpen(true)} className="w-full text-sm mt-3 border border-[#C9A84C]/30 text-[#F0EDE6] hover:bg-[#C9A84C]/10 hover:text-[#F0EDE6]">
                <AlertCircle size={14} className="mr-2" /> Report listing
            </Button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
                    <div className="relative w-full max-w-lg bg-[#121212] border border-[#C9A84C]/20 rounded-lg p-6 z-10 shadow-2xl">
                        <h3 className="font-serif text-lg text-[#F0EDE6] mb-2">Report this listing</h3>
                        <p className="text-sm text-[#8A8680] mb-4">Let us know why you think this listing should be reviewed.</p>
                        <div className="space-y-3">
                            <Input placeholder="Short reason (e.g. 'Fraud', 'Inaccurate info')" value={reason} onChange={e => setReason(e.target.value)} />
                            <Textarea placeholder="Optional message (details)" value={message} onChange={e => setMessage(e.target.value)} />
                            {error && <p className="text-xs text-red-500">{error}</p>}
                            {ok && <p className="text-xs text-green-500">Report submitted — thank you.</p>}
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={() => setOpen(false)} className="border-white/20 text-[#F0EDE6] hover:bg-white/10 hover:text-[#F0EDE6]">Cancel</Button>
                            <Button onClick={submit} disabled={loading || ok} className="bg-[#C9A84C] text-[#0F0F0F] hover:bg-[#E2C47A]">{loading ? "Sending…" : "Submit report"}</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
