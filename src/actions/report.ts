"use server";

import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { sanitizeText } from "@/lib/sanitize";

const ReportSchema = z.object({
  listingId: z.string().min(1),
  reason: z.string().min(3).max(200),
  message: z.string().max(2000).optional(),
});

export type ReportPayload = z.infer<typeof ReportSchema>;

export async function createReport(payload: ReportPayload) {
  const validation = ReportSchema.safeParse(payload);
  if (!validation.success) {
    return { ok: false, error: validation.error.issues[0].message };
  }

  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);

  const reporterId = session?.user?.id;
  if (!reporterId) {
    return { ok: false, status: 401, error: "You must be signed in to report a listing." };
  }

  try {
    const rec = await prisma.report.create({
      data: {
        listingId: payload.listingId,
        reason: sanitizeText(payload.reason) ?? payload.reason,
        message: sanitizeText(payload.message) ?? null,
        reporterId,
      },
    });

    console.log(
      `[Report] New report ${rec.id} on listing ${payload.listingId} by ${reporterId}`,
    );

    return { ok: true };
  } catch (err) {
    console.error("[createReport]", err);
    return { ok: false, error: "Failed to create report." };
  }
}

export async function getReports() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized", reports: [] };
  if ((session.user as { role?: string }).role !== "ADMIN") {
    return { ok: false, error: "Permission denied", reports: [] };
  }

  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      listing: { select: { id: true, title: true, slug: true } },
      reporter: { select: { id: true, email: true, name: true } },
    },
  });
  return { ok: true, reports };
}

export async function updateReportStatus(
  reportId: string,
  status: string,
  notes?: string,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized" };
  if ((session.user as { role?: string }).role !== "ADMIN") {
    return { ok: false, error: "Permission denied" };
  }

  try {
    await prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        notes: notes ?? undefined,
        processedBy: session.user.id,
        processedAt: new Date(),
      },
    });
    return { ok: true };
  } catch (err) {
    console.error("[updateReportStatus]", err);
    return { ok: false, error: "Failed to update report." };
  }
}
