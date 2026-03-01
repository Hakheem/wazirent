import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma  from "../../lib/prisma";
import { headers } from "next/headers";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";

  // Only agents/admins reach onboarding
  if (role === "USER") redirect("/properties");

  // Already onboarded — send them to the real dashboard
  const dbUser = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: { onboardingComplete: true },
  });

  if (dbUser?.onboardingComplete) redirect("/dashboard");

  return <>{children}</>;
}

