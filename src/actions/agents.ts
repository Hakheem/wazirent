"use server";

import prisma from "@/lib/prisma";

export interface PublicAgent {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  activeListingsCount: number;
  cities: string[];
}

export async function getPublicAgents(): Promise<PublicAgent[]> {
  const users = await prisma.user.findMany({
    where: {
      role: "AGENT",
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      image: true,
      listings: {
        where: { status: "ACTIVE" },
        select: { city: true, county: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return users.map((u) => {
    const citySet = new Set(
      u.listings
        .map((l) => [l.city, l.county].filter(Boolean).join(", "))
        .filter(Boolean),
    );

    return {
      id: u.id,
      name: u.name ?? "Agent",
      email: u.email,
      phone: u.phone ?? null,
      image: u.image ?? null,
      activeListingsCount: u.listings.length,
      cities: Array.from(citySet).slice(0, 2),
    };
  });
}

