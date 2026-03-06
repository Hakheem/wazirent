"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const ProfileSchema = z.object({
  name:  z.string().min(2).max(60),
  phone: z.string().max(20).optional().nullable(),
});

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function updateProfile(data: { name: string; phone?: string | null }): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized" };

  const v = ProfileSchema.safeParse(data);
  if (!v.success) return { ok: false, error: v.error.issues[0].message };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data:  { name: data.name, phone: data.phone ?? null },
    });
    revalidatePath("/account");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to update profile" };
  }
}

export async function getSavedListings(ids: string[]) {
  if (!ids.length) return [];
  const raw = await prisma.listing.findMany({
    where:   { id: { in: ids }, status: "ACTIVE" },
    include: { agent: { select: { id: true, name: true, image: true, agencyName: true, agentType: true, county: true, town: true } } },
  });
  return raw.map(l => ({ ...l, price: Number(l.price) }));
}

export async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: {
      id:          true,
      name:        true,
      email:       true,
      image:       true,
      phone:       true,
      createdAt:   true,
      role:        true,
      agentType:   true,
      agencyName:  true,
      county:      true,
      town:        true,
    },
  });
  return user;
}

