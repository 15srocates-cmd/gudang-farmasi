"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordStockMovement } from "@/lib/stock-service";
import { getActorUserId } from "@/lib/auth";

export async function quarantineBatchAction(formData: FormData) {
  const itemBatchId = Number(formData.get("itemBatchId"));
  const notes = String(formData.get("notes") ?? "").trim() || "Dipindahkan ke Karantina";
  if (!itemBatchId) return;

  const actorId = await getActorUserId();
  const batch = await prisma.itemBatch.findUnique({ where: { id: itemBatchId } });
  if (!batch || batch.status !== "active") return;

  const karantinaLoc = await prisma.storageLocation.findFirst({
    where: { zone: "karantina" },
  });

  await prisma.$transaction(async (tx) => {
    await tx.itemBatch.update({
      where: { id: batch.id },
      data: {
        status: "quarantine",
        ...(karantinaLoc ? { storageLocationId: karantinaLoc.id } : {}),
      },
    });

    await tx.stockMovement.create({
      data: {
        itemId: batch.itemId,
        itemBatchId: batch.id,
        movementType: "QUARANTINE",
        referenceType: "quarantine",
        referenceId: batch.id,
        referenceNumber: `KAR-${batch.batchNumber}`,
        qtyChange: 0,
        balanceBefore: batch.qtyAvailable,
        balanceAfter: batch.qtyAvailable,
        unitPrice: batch.unitPrice,
        notes,
        createdBy: actorId,
      },
    });
  });

  revalidatePath("/pemusnahan");
  revalidatePath("/stok");
  revalidatePath("/kartu-stok");
  revalidatePath("/");
}

export async function disposeBatchAction(formData: FormData) {
  const itemBatchId = Number(formData.get("itemBatchId"));
  const reason = String(formData.get("reason") ?? "expired");
  const witnessNotes =
    String(formData.get("witnessNotes") ?? "").trim() ||
    "Disaksikan Apoteker PJ IFK & Dinas Kesehatan";
  if (!itemBatchId) return;

  const actorId = await getActorUserId();
  const batch = await prisma.itemBatch.findUnique({ where: { id: itemBatchId } });
  if (!batch || batch.qtyAvailable <= 0) return;

  const now = new Date();
  const disposalNumber = `BAP/${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}/${Math.floor(1000 + Math.random() * 9000)}`;

  await prisma.$transaction(async (tx) => {
    const disposal = await tx.disposal.create({
      data: {
        disposalNumber,
        disposalDate: now,
        reason,
        status: "approved",
        witnessNotes,
        createdBy: actorId,
        approvedBy: actorId,
        approvedAt: now,
        items: {
          create: {
            itemBatchId: batch.id,
            qty: batch.qtyAvailable,
            unitPrice: batch.unitPrice,
            notes: `Pemusnahan batch ${batch.batchNumber}`,
          },
        },
      },
    });

    await recordStockMovement(tx, {
      itemBatchId: batch.id,
      movementType: "DISPOSAL",
      qtyChange: -batch.qtyAvailable,
      referenceType: "disposal",
      referenceId: disposal.id,
      referenceNumber: disposal.disposalNumber,
      notes: `Pemusnahan (${reason}) — ${witnessNotes}`,
      createdBy: actorId,
    });
  });

  revalidatePath("/pemusnahan");
  revalidatePath("/stok");
  revalidatePath("/kartu-stok");
  revalidatePath("/");
}
