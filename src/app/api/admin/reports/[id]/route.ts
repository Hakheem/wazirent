import { NextRequest, NextResponse } from "next/server";
import { updateReportStatus } from "@/actions/report";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  const { status, notes } = body;
  if (!status)
    return NextResponse.json({ error: "Missing status" }, { status: 400 });

  const res = await updateReportStatus(id, status, notes);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
