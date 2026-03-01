"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export type OnboardingPayload = {
  legalName:       string;
  whatsapp:        string;
  county:          string;
  town:            string;
  agentType:       "INDIVIDUAL" | "AGENCY";
  agencyName?:     string | null;
  earbLicense?:    string | null;
  yearsExperience: string;
  specialisations: string[];
  pitch:           string;
  selectedPlan:    string;
  avatarUrl?:      string | null;
};

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function completeOnboarding(
  data: OnboardingPayload
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "AGENT" && role !== "ADMIN")
    return { ok: false, error: "Only agents can complete onboarding." };

  if (!data.legalName?.trim())       return { ok: false, error: "Legal name is required." };
  if (!data.whatsapp?.trim())        return { ok: false, error: "WhatsApp number is required." };
  if (!data.county?.trim())          return { ok: false, error: "County is required." };
  if (!data.town?.trim())            return { ok: false, error: "Town is required." };
  if (!data.yearsExperience?.trim()) return { ok: false, error: "Experience level is required." };
  if (!data.specialisations?.length) return { ok: false, error: "At least one specialisation is required." };
  if (!data.pitch?.trim())           return { ok: false, error: "Profile pitch is required." };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        legalName:          data.legalName.trim(),
        whatsapp:           data.whatsapp.trim(),
        county:             data.county.trim(),
        town:               data.town.trim(),
        agentType:          data.agentType,
        agencyName:         data.agencyName  ?? null,
        earbLicense:        data.earbLicense ?? null,
        yearsExperience:    data.yearsExperience.trim(),
        specialisations:    data.specialisations,
        pitch:              data.pitch.trim(),
        selectedPlan:       data.selectedPlan,
        onboardingComplete: true,
        termsAcceptedAt:    new Date(),
        ...(data.avatarUrl ? { image: data.avatarUrl } : {}),
      },
    });

    // Create trial subscription (upsert — safe if it already exists)
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 21);

    await prisma.subscription.upsert({
      where:  { userId: session.user.id },
      update: {},
      create: {
        userId:      session.user.id,
        plan:        "FREE",
        status:      "TRIALING",
        trialEndsAt: trialEnd,
      },
    });

    return { ok: true };
  } catch (err) {
    console.error("[completeOnboarding]", err);
    return { ok: false, error: "Failed to save profile. Please try again." };
  }
}

