import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma  from "../../lib/prisma";
import { headers } from "next/headers";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role === "USER") redirect("/properties");

  // Agents must complete onboarding first.
  // We redirect to /onboarding (not /dashboard/onboarding) so this layout
  // does NOT wrap the onboarding page — no redirect loop.
  if (role === "AGENT") {
    const dbUser = await prisma.user.findUnique({ 
      where:  { id: session.user.id },
      select: { onboardingComplete: true },
    });

    if (!dbUser?.onboardingComplete) {
      redirect("/onboarding");
    }
  }

  return <>{children}</>;
}

