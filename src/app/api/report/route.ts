import { NextResponse, NextRequest } from "next/server";
import { createReport } from "@/actions/report";
import { verifyWebhookSignature } from "@/lib/paystack";

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL!);
    return origin === appUrl.origin;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  // CSRF / same-origin check
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad JSON" }, { status: 400 });

  const res = await createReport(body);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
