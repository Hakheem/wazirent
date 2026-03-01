import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// ─── Types ────────────────────────────────────────────────────────────────────
// Define a strict User type that includes your custom role
export type Role = "USER" | "AGENT" | "ADMIN";

export interface ExtendedUser {
  id: string;
  email: string;
  role: Role;
  name?: string;
  image?: string;
}

// ─── Core session getter ──────────────────────────────────────────────────────

export async function getSession() {
  // In Next.js 15, headers() must be awaited
  const headerList = await headers();
  const session = await auth.api.getSession({
    headers: headerList,
  });
  
  // Cast the user to include our custom role
  if (session) {
    return {
      ...session,
      user: session.user as ExtendedUser
    };
  }
  return null;
}

// ─── Auth guards ──────────────────────────────────────────────────────────────

export async function requireAuth() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function requireAgent() {
  const session = await requireAuth();
  if (!isAgent(session.user.role)) {
    redirect("/"); // Or a custom /unauthorized page
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if (!isAdmin(session.user.role)) {
    redirect("/");
  }
  return session;
}

// ─── Role checkers (Client & Server safe) ────────────────────────────────────

export function isUser(role?: Role | string | null): boolean {
  return role === "USER" || role === "AGENT" || role === "ADMIN";
}

export function isAgent(role?: Role | string | null): boolean {
  return role === "AGENT" || role === "ADMIN";
}

export function isAdmin(role?: Role | string | null): boolean {
  return role === "ADMIN";
}

