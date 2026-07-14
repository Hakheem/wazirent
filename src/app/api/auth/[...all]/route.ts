import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextRequest } from "next/server";

const RATE_WINDOW_MS = 60_000; // 1 minute
const MAX_ATTEMPTS = 6; // allow 6 attempts per window
const attempts = new Map<string, { count: number; resetAt: number }>();

function getIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for") || "unknown";
}

function isRateLimited(req: NextRequest) {
  try {
    const ip = getIp(req);
    const now = Date.now();
    const entry = attempts.get(ip);
    if (!entry || entry.resetAt < now) {
      attempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
      return false;
    }
    entry.count += 1;
    attempts.set(ip, entry);
    return entry.count > MAX_ATTEMPTS;
  } catch {
    return false;
  }
}

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

export async function POST(req: NextRequest) {
  if (isRateLimited(req)) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { "Content-Type": "application/json" },
    });
  }
  return handler.POST(req as any);
}
