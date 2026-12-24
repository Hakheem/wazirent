import { NextResponse, NextRequest } from "next/server";
import { createReport } from "@/actions/report";

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer") ?? "";
  if (!origin && !referer) return true;
  try {
    const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin);
    const requestOrigin = origin
      ? new URL(origin).origin
      : new URL(referer).origin;
    return requestOrigin === appUrl.origin;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad JSON" }, { status: 400 });

  const res = await createReport(body);
  if (!res.ok) {
    const status = "status" in res && res.status === 401 ? 401 : 400;
    return NextResponse.json({ error: res.error }, { status });
  }
  return NextResponse.json({ ok: true });
}

