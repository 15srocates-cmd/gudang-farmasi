"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { allocateFefoBatches, recordStockMovement } from "@/lib/stock-service";
import { getActorUserId } from "@/lib/auth";

function generateDocNumber(prefix: string) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}/${y}${m}${d}/${rand}`;
}

const lplpoItemSchema = z.object({
  itemId: z.coerce.number().int().positive(),
  stockInitial: z.coerce.number().int().min(0).default(0),
  qtyReceived: z.coerce.number().int().min(0).default(0),
  qtyUsed: z.coerce.number().int().min(0).default(0),
  qtyRequested: z.coerce.number().int().min(0).default(0),
  qtyApproved: z.coerce.number().int().min(1, "Jumlah disetujui minimal 1"),
});

const createLplpoSchema = z.object({
  healthFacilityId: z.coerce.number().int().positive(),
  periodMonth: z.coerce.number().int().min(1).max(12),
  periodYear: z.coerce.number().int().min(2020).max(2100),
  requestType: z.enum(["rutin", "cito"]),
  notes: z.string().trim().optional(),
  items: z.array(lplpoItemSchema).min(1, "Minimal 1 item obat wajib diisi"),
});

export async function createLplpoAction(payload: {
  healthFacilityId: number;
  periodMonth: number;
  periodYear: number;
  requestType: "rutin" | "cito";
  notes?: string;
  items: Array<{
    itemId: number;
    stockInitial: number;
    qtyReceived: number;
    qtyUsed: number;
    qtyRequested: number;
    qtyApproved: number;
  }>;
}) {
  const parsed = createLplpoSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data LPLPO tidak valid" };
  }

  const actorId = await getActorUserId();

  const data = parsed.data;
  const lplpoNumber = generateDocNumber("LPLPO");

  await prisma.lplpoReport.create({
    data: {
      lplpoNumber,
      healthFacilityId: data.healthFacilityId,
      periodMonth: data.periodMonth,
      periodYear: data.periodYear,
      requestType: data.requestType,
      status: "approved",
      notes: data.notes || null,
      createdBy: actorId,
      approvedBy: actorId,
      approvedAt: new Date(),
      items: {
        create: data.items.map((it) => ({
          itemId: it.itemId,
          stockInitial: it.stockInitial,
          qtyReceived: it.qtyReceived,
          qtyUsed: it.qtyUsed,
          stockEnding: Math.max(0, it.stockInitial + it.qtyReceived - it.qtyUsed),
          qtyRequested: it.qtyRequested,
          qtyApproved: it.qtyApproved,
        })),
      },
    },
  });

  revalidatePath("/distribusi");
  redirect("/distribusi");
}

export async function generateSbbkFromLplpoAction(lplpoId: number) {
  const lplpo = await prisma.lplpoReport.findUnique({
    where: { id: lplpoId },
    include: {
      items: { include: { item: { include: { unit: true } } } },
    },
  });

  if (!lplpo) {
    return { error: "Dokumen LPLPO tidak ditemukan." };
  }
  if (lplpo.status === "distributed" || lplpo.status === "completed") {
    return { error: "LPLPO ini sudah diterbitkan SBBK-nya." };
  }

  const actorId = await getActorUserId();

  // Pre-check alokasi FEFO semua item sebelum transaksi
  const plannedAllocations: Array<{
    itemId: number;
    itemBatchId: number;
    qty: number;
    unitPrice: number;
  }> = [];

  for (const row of lplpo.items) {
    if (row.qtyApproved <= 0) continue;
    const { allocations, shortage, totalAllocated } = await allocateFefoBatches(
      row.itemId,
      row.qtyApproved
    );
    if (shortage > 0) {
      return {
        error: `Stok aktif tidak mencukupi untuk ${row.item.name} (diminta: ${row.qtyApproved}, tersedia layak edar: ${totalAllocated} ${row.item.unit.name}).`,
      };
    }
    for (const a of allocations) {
      plannedAllocations.push({
        itemId: row.itemId,
        itemBatchId: a.itemBatchId,
        qty: a.qtyAllocated,
        unitPrice: a.unitPrice,
      });
    }
  }

  if (plannedAllocations.length === 0) {
    return { error: "Tidak ada item yang disetujui untuk didistribusikan." };
  }

  const sbbkNumber = generateDocNumber("SBBK");
  let createdDistributionId = 0;

  try {
    await prisma.$transaction(async (tx) => {
      const dist = await tx.distribution.create({
        data: {
          sbbkNumber,
          distributionDate: new Date(),
          healthFacilityId: lplpo.healthFacilityId,
          lplpoReportId: lplpo.id,
          status: "dispatched",
          notes: `Distribusi berdasarkan ${lplpo.lplpoNumber} (Alokasi Otomatis FEFO)`,
          createdBy: actorId,
          approvedBy: actorId,
        },
      });
      createdDistributionId = dist.id;

      for (const alloc of plannedAllocations) {
        await tx.distributionItem.create({
          data: {
            distributionId: dist.id,
            itemId: alloc.itemId,
            itemBatchId: alloc.itemBatchId,
            qty: alloc.qty,
            unitPrice: alloc.unitPrice,
            subtotal: alloc.qty * alloc.unitPrice,
          },
        });

        await recordStockMovement(tx, {
          itemBatchId: alloc.itemBatchId,
          movementType: "OUT",
          qtyChange: -alloc.qty,
          referenceType: "distribution",
          referenceId: dist.id,
          referenceNumber: dist.sbbkNumber,
          notes: `SBBK untuk LPLPO ${lplpo.lplpoNumber}`,
          createdBy: actorId,
        });
      }

      await tx.lplpoReport.update({
        where: { id: lplpo.id },
        data: { status: "distributed" },
      });
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menerbitkan SBBK.",
    };
  }

  revalidatePath("/distribusi");
  revalidatePath("/stok");
  revalidatePath("/kartu-stok");
  revalidatePath("/");
  redirect(`/distribusi/sbbk/${createdDistributionId}`);
}

export async function markSbbkReceivedAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const recipientName = String(formData.get("recipientName") ?? "").trim();
  if (!id || !recipientName) return;

  const dist = await prisma.distribution.update({
    where: { id },
    data: {
      status: "received",
      recipientName,
      receivedAt: new Date(),
    },
  });

  if (dist.lplpoReportId) {
    await prisma.lplpoReport.update({
      where: { id: dist.lplpoReportId },
      data: { status: "completed" },
    });
  }

  revalidatePath(`/distribusi/sbbk/${id}`);
  revalidatePath("/distribusi");
}
