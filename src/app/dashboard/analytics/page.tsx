import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAgentAnalytics } from "@/actions/analytics";
import AnalyticsClient from "./_components/AnalyticsClient";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role === "USER") redirect("/account");

  const result = await getAgentAnalytics();

  if (!result.ok) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="font-sans text-[14px] text-red-400">{result.error}</p>
      </div>
    );
  }

  return <AnalyticsClient data={result.data} isAdmin={role === "ADMIN"} />;
}
