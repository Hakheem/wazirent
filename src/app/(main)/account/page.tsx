import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/account";
import AccountClient from "./_components/AccountClient";

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return <AccountClient user={user} />;
}

