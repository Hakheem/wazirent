import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile, getSubscriptionInfo } from "@/actions/settings";
import SettingsClient from "./_components/SettingsClient";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role === "USER") redirect("/account");

  const [profile, subscription] = await Promise.all([
    getProfile(),
    getSubscriptionInfo(),
  ]);

  if (!profile) redirect("/sign-in");

  return <SettingsClient profile={profile} subscription={subscription} />;
}

 