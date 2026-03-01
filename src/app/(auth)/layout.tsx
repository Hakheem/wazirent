import type { Metadata } from "next";
import AuthLayoutClient from "./AuthLayoutClient";

export const metadata: Metadata = {
  title: {
    default: "Authentication | WaziRent",
    template: "%s | WaziRent",
  },
  description: "Sign in, sign up, or access your WaziRent account to find your perfect property in Kenya.",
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

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main id="main-content" className="w-full min-h-screen">
      <AuthLayoutClient>{children}</AuthLayoutClient>
    </main>
  );
}

