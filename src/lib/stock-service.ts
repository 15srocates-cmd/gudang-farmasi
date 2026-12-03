import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export type MovementType =
  | "IN"
  | "OUT"
  | "ADJUSTMENT_IN"
  | "ADJUSTMENT_OUT"
  | "QUARANTINE"
  | "DISPOSAL"
  | "RETURN";

export interface RecordMovementInput {
  itemBatchId: number;
  movementType: MovementType;
  qtyChange: number; // positif untuk masuk, negatif untuk keluar
  referenceType: string;
  referenceId: number;
  referenceNumber: string;
  notes?: string;
  createdBy: number;
}

export interface FefoAllocation {
  itemBatchId: number;
  batchNumber: string;
  expiredDate: Date;
  fundingSourceName: string;
  storageLocationName: string;
  unitPrice: number;
  qtyAvailable: number;
  qtyAllocated: number;
}

/**
 * Satu pintu untuk semua mutasi stok.
 * Wajib dipanggil di dalam Prisma interactive transaction ($transaction)
 * agar update ItemBatch dan insert StockMovement selalu atomik.
 */
export async function recordStockMovement(
  tx: Prisma.TransactionClient,
  input: RecordMovementInput
) {
  const batch = await tx.itemBatch.findUnique({
    where: { id: input.itemBatchId },
  });

  if (!batch) {
    throw new Error(`Batch ID ${input.itemBatchId} tidak ditemukan.`);
  }

  const isOutbound = input.qtyChange < 0;
  if (isOutbound && batch.status !== "active" && input.movementType === "OUT") {
    throw new Error(
      `Batch ${batch.batchNumber} berstatus "${batch.status}" dan tidak dapat didistribusikan.`
    );
  }

  const balanceBefore = batch.qtyAvailable;
  const balanceAfter = balanceBefore + input.qtyChange;

  if (balanceAfter < 0) {
    throw new Error(
      `Stok tidak mencukupi untuk batch ${batch.batchNumber} (tersedia: ${balanceBefore}, diminta: ${Math.abs(input.qtyChange)}).`
    );
  }

  const nextStatus =
    input.movementType === "QUARANTINE"
      ? "quarantine"
      : balanceAfter === 0
        ? "empty"
        : batch.status === "empty" && balanceAfter > 0
          ? "active"
          : batch.status;

  const updatedBatch = await tx.itemBatch.update({
    where: { id: batch.id },
    data: {
      qtyAvailable: balanceAfter,
      status: nextStatus,
    },
  });

  const movement = await tx.stockMovement.create({
    data: {
      itemId: batch.itemId,
      itemBatchId: batch.id,
      movementType: input.movementType,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      referenceNumber: input.referenceNumber,
      qtyChange: input.qtyChange,
      balanceBefore,
      balanceAfter,
      unitPrice: batch.unitPrice,
      notes: input.notes,
      createdBy: input.createdBy,
    },
  });

  return { batch: updatedBatch, movement };
}

/**
 * FefoAllocatorService:
 * Memilih batch aktif dengan tanggal kadaluarsa (ED) paling dekat terlebih dahulu
 * (First Expired, First Out) yang belum kadaluarsa hari ini.
 */
export async function allocateFefoBatches(
  itemId: number,
  qtyNeeded: number,
  minDaysBeforeExpiry = 1
): Promise<{
  allocations: FefoAllocation[];
  totalAllocated: number;
  shortage: number;
}> {
  if (qtyNeeded <= 0) {
    return { allocations: [], totalAllocated: 0, shortage: 0 };
  }

  const minExpiryDate = new Date();
  minExpiryDate.setDate(minExpiryDate.getDate() + minDaysBeforeExpiry);

  const batches = await prisma.itemBatch.findMany({
    where: {
      itemId,
      status: "active",
      qtyAvailable: { gt: 0 },
      expiredDate: { gte: minExpiryDate },
    },
    include: {
      fundingSource: true,
      storageLocation: true,
    },
    orderBy: [{ expiredDate: "asc" }, { id: "asc" }],
  });

  const allocations: FefoAllocation[] = [];
  let remaining = qtyNeeded;

  for (const batch of batches) {
    if (remaining <= 0) break;
    const take = Math.min(batch.qtyAvailable, remaining);
    allocations.push({
      itemBatchId: batch.id,
      batchNumber: batch.batchNumber,
      expiredDate: batch.expiredDate,
      fundingSourceName: batch.fundingSource.name,
      storageLocationName: batch.storageLocation.name,
      unitPrice: batch.unitPrice,
      qtyAvailable: batch.qtyAvailable,
      qtyAllocated: take,
    });
    remaining -= take;
  }

  return {
    allocations,
    totalAllocated: qtyNeeded - remaining,
    shortage: remaining,
  };
}
