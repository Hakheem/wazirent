
import { getPublicAgents } from "@/actions/agents";
import AgentsPageClient from "./AgentsPageClient";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const agents = await getPublicAgents();
  return <AgentsPageClient agents={agents} />;
}

