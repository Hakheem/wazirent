import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
// getAgentLeadsPaged has the correct signature for the leads page UI
import { getAgentLeadsPaged, getAdminLeads } from "@/actions/leads";
import LeadsClient from "./_components/LeadsClient";

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : Array.isArray(v) ? v[0] : "";
}

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role === "USER") redirect("/account");

  const sp     = await searchParams;
  const q      = str(sp.q);
  const unread = sp.unread === "true";
  const page   = sp.page ? parseInt(str(sp.page)) : 1;

  const result = role === "ADMIN"
    ? await getAdminLeads({ q, unread, page })
    : await getAgentLeadsPaged({ unread, page });

  // Safe destructure — all branches now return these fields
  const leads = result.leads ?? [];
  const total = result.total ?? 0;
  const pages = result.pages ?? 1;

  return (
    <LeadsClient
      leads={leads}
      total={total}
      pages={pages}
      page={page}
      isAdmin={role === "ADMIN"}
      currentQ={q}
      currentUnread={unread}
    />
  );
}

