
import prisma from "@/lib/prisma";
import { AdminListingsTable } from "./_components/AdminListingsTable";
import { ListingStatus } from "@/generated/prisma/enums";
import { Prisma } from "@/generated/prisma/client";

export const metadata = { title: "Listings · Admin" };
export const dynamic = "force-dynamic";

const STATUSES = ["ALL", "PENDING", "ACTIVE", "REJECTED", "ARCHIVED"] as const;

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const { status = "PENDING", q = "", page = "1" } = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const take = 20;
  const skip = (currentPage - 1) * take;

  const validStatus =
    status !== "ALL" && Object.values(ListingStatus).includes(status as ListingStatus)
      ? (status as ListingStatus)
      : undefined;

  const where: Prisma.ListingWhereInput = {
    ...(validStatus ? { status: validStatus } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
            { agent: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [listings, total, counts] = await Promise.all([
    prisma.listing.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        agent: { select: { id: true, name: true, email: true, image: true } },
        _count: { select: { leads: true } },
      },
    }),
    prisma.listing.count({ where }),
    prisma.listing.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));

  const serializedListings = listings.map((l) => ({
    id: l.id,
    title: l.title,
    city: l.city,
    county: l.county,
    type: String(l.type),
    status: String(l.status),
    price: Number(l.price),
    createdAt: l.createdAt,
    images: l.images,
    agent: {
      id: l.agent.id,
      name: l.agent.name ?? l.agent.email,
      email: l.agent.email,
      image: l.agent.image ?? null,
    },
    _count: l._count,
  }));

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl" style={{ color: "#F0EDE6" }}>
          Listings
        </h1>
        <p className="mt-1 text-sm" style={{ color: "#8A8680" }}>
          Review, approve or reject agent listings.
        </p>
      </div>

      <AdminListingsTable
        listings={serializedListings}
        total={total}
        page={currentPage}
        take={take}
        status={validStatus ?? "ALL"}
        q={q}
        countMap={countMap}
        statuses={[...STATUSES]}
      />
    </div>
  );
}

