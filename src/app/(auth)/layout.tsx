import type { Metadata } from "next";
import { getSiteStats } from "@/actions/listing";
import AuthLayoutClient from "./AuthLayoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Authentication | WaziRent",
    template: "%s | WaziRent",
  },
  description:
    "Sign in, sign up, or access your WaziRent account to find your perfect property in Kenya.",
  keywords: [
    "sign in",
    "login",
    "create account",
    "real estate Kenya",
    "property registration",
  ],
  robots: {
    index: false,
    follow: false,
  },
};

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default async function AuthLayout({ children }: AuthLayoutProps) {
  const stats = await getSiteStats();

  return (
    <main id="main-content" className="min-h-screen w-full bg-paper text-ink">
      <AuthLayoutClient stats={stats}>{children}</AuthLayoutClient>
    </main>
  );
}

