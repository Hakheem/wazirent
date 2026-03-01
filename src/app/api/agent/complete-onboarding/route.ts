import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma  from "../../../../lib/prisma";
import { headers } from "next/headers";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json() as {
      phone?:   string;
      bio?:     string;
      acceptedTerms?: boolean;
    };

    if (!body.acceptedTerms) {
      return NextResponse.json({ error: "You must accept the terms to continue." }, { status: 400 });
    }

    if (!body.phone?.trim()) {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phone:              body.phone.trim(),
        bio:                body.bio?.trim() ?? null,
        onboardingComplete: true,
        termsAcceptedAt:    new Date(),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[agent/complete-onboarding]", err);
    return NextResponse.json({ error: "Failed to save profile." }, { status: 500 });
  }
}

