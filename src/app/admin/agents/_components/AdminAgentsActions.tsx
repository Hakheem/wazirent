"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShieldOff, ShieldCheck, Loader2 } from "lucide-react";
import { suspendAgent, reinstateAgent } from "@/actions/admin";
import { toast } from "sonner";

export function AdminAgentActions({
  agent,
}: {
  agent: { id: string; isActive: boolean };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(
    fn: (id: string) => Promise<{ ok: boolean; error?: string }>,
    msg: string
  ) {
    startTransition(async () => {
      const res = await fn(agent.id);
      if (res.ok) { toast.success(msg); router.refresh(); }
      else toast.error(res.error ?? "Action failed.");
    });
  }

  return (
    <div
      className="rounded-xl p-6 border space-y-4"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <h2 className="text-xs uppercase tracking-widest" style={{ color: "#5A5750" }}>
        Admin Actions
      </h2>
      <div className="flex flex-wrap gap-3">
        {agent.isActive ? (
          <button
            onClick={() => run(suspendAgent, "Agent suspended and listings archived.")}
            disabled={pending}
            className="flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium"
            style={{ background: "rgba(239,68,68,0.1)", color: "#F87171" }}
          >
            {pending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ShieldOff size={14} />
            )}
            Suspend Agent
          </button>
        ) : (
          <button
            onClick={() => run(reinstateAgent, "Agent reinstated.")}
            disabled={pending}
            className="flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-medium"
            style={{ background: "rgba(52,211,153,0.12)", color: "#34D399" }}
          >
            {pending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ShieldCheck size={14} />
            )}
            Reinstate Agent
          </button>
        )}
      </div>
    </div>
  );
}

