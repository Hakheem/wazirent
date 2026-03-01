import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma  from "../../lib/prisma";
import { headers } from "next/headers";
import Sidebar from "./_components/Sidebar";
import DashboardTopbar from "./_components/DashboardTopbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role === "USER") redirect("/properties");

  if (role === "AGENT") {
    const dbUser = await prisma.user.findUnique({
      where:  { id: session.user.id },
      select: { onboardingComplete: true },
    });
    if (!dbUser?.onboardingComplete) redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen bg-[#0F0F0F]">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <DashboardTopbar />
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

