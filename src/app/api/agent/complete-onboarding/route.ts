
import prisma  from "../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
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
      legalName?:       string;
      whatsapp?:        string;
      county?:          string;
      town?:            string;
      agentType?:       string;
      agencyName?:      string | null;
      earbLicense?:     string | null;
      yearsExperience?: string;
      specialisations?: string[];
      pitch?:           string;
      selectedPlan?:    string;
      acceptedTerms?:   boolean;
      avatarUrl?:       string | null; // will be populated once Cloudinary is wired
    };

    // Validate required fields
    if (!body.acceptedTerms)           return NextResponse.json({ error: "Terms must be accepted." }, { status: 400 });
    if (!body.legalName?.trim())       return NextResponse.json({ error: "Legal name is required." }, { status: 400 });
    if (!body.whatsapp?.trim())        return NextResponse.json({ error: "WhatsApp number is required." }, { status: 400 });
    if (!body.county?.trim())          return NextResponse.json({ error: "County is required." }, { status: 400 });
    if (!body.town?.trim())            return NextResponse.json({ error: "Town is required." }, { status: 400 });
    if (!body.yearsExperience?.trim()) return NextResponse.json({ error: "Experience level is required." }, { status: 400 });
    if (!body.specialisations?.length) return NextResponse.json({ error: "At least one specialisation is required." }, { status: 400 });
    if (!body.pitch?.trim())           return NextResponse.json({ error: "Profile pitch is required." }, { status: 400 });

    // Update user record
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        legalName:          body.legalName.trim(),
        whatsapp:           body.whatsapp.trim(),
        county:             body.county.trim(),
        town:               body.town.trim(),
        agentType:          body.agentType ?? "INDIVIDUAL",
        agencyName:         body.agencyName ?? null,
        earbLicense:        body.earbLicense ?? null,
        yearsExperience:    body.yearsExperience.trim(),
        specialisations:    body.specialisations,
        pitch:              body.pitch.trim(),
        selectedPlan:       body.selectedPlan ?? "PRO",
        onboardingComplete: true,
        termsAcceptedAt:    new Date(),
        // image will be updated separately once Cloudinary upload is wired
        ...(body.avatarUrl ? { image: body.avatarUrl } : {}),
      },
    });

    // Create subscription record (FREE plan = 21-day trial)
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 21);

    // Upsert — safe to call even if subscription was auto-created
    await prisma.subscription.upsert({
      where:  { userId: session.user.id },
      update: {},  // don't overwrite if already exists
      create: {
        userId:      session.user.id,
        plan:        "FREE",
        status:      "TRIALING",
        trialEndsAt: trialEnd,
      },
    });

    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("[agent/complete-onboarding]", err);
    return NextResponse.json({ error: "Failed to save profile." }, { status: 500 });
  }
}

