import prisma from "@/lib/prisma";
import { AdminListingsTable } from "./_components/AdminListingsTable";

export const metadata = { title: "Listings · Admin" };

const STATUSES = ["ALL", "PENDING", "ACTIVE", "REJECTED", "ARCHIVED"] as const;

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const { status = "PENDING", q = "", page = "1" } = await searchParams;
  const take = 20;
  const skip = (Number(page) - 1) * take;

  const where = {
    ...(status !== "ALL" ? { status: status as any } : {}),
    ...(q ? {
      OR: [
        { title: { contains: q, mode: "insensitive" as const } },
        { city:  { contains: q, mode: "insensitive" as const } },
        { agent: { name: { contains: q, mode: "insensitive" as const } } },
      ],
    } : {}),
  };

  const [listings, total] = await Promise.all([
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
  ]); 

  // Count badges for tabs
  const counts = await prisma.listing.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Listings</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>
          Review, approve or reject agent listings.
        </p>
      </div>

      <AdminListingsTable
        listings={listings as any}
        total={total}
        page={Number(page)}
        take={take}
        status={status}
        q={q}
        countMap={countMap}
        statuses={[...STATUSES]}
      />
    </div>
  );
}

