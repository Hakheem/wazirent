import prisma from "@/lib/prisma";
import { AdminAgentsTable } from "./_components/AdminAgentsTable";

export const metadata = { title: "Agents · Admin" };
export const dynamic = "force-dynamic";

export default async function AdminAgentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { q = "", status = "ALL", page = "1" } = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const take = 20;
  const skip = (currentPage - 1) * take;

  const where = {
    role: "AGENT" as const,
    ...(status === "ACTIVE" ? { isActive: true } : {}),
    ...(status === "SUSPENDED" ? { isActive: false } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { agencyName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [agents, total, activeCount, suspendedCount] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        phone: true,
        agencyName: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            listings: true,
            leads: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
    prisma.user.count({ where: { role: "AGENT", isActive: true } }),
    prisma.user.count({ where: { role: "AGENT", isActive: false } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl" style={{ color: "#F0EDE6" }}>
          Agents
        </h1>
        <p className="mt-1 text-sm" style={{ color: "#8A8680" }}>
          Manage agent accounts and access.
        </p>
      </div>

      <AdminAgentsTable
        agents={agents}
        total={total}
        page={currentPage}
        take={take}
        q={q}
        status={status}
        activeCount={activeCount}
        suspendedCount={suspendedCount}
      />
    </div>
  );
}
