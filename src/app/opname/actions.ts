"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordStockMovement } from "@/lib/stock-service";
import { getActorUserId } from "@/lib/auth";

export async function recordQuickOpnameAction(formData: FormData) {
  const itemBatchId = Number(formData.get("itemBatchId"));
  const physicalQty = Number(formData.get("physicalQty"));
  const reason = String(formData.get("reason") ?? "").trim() || "Penyesuaian Stock Opname";

  if (!itemBatchId || Number.isNaN(physicalQty) || physicalQty < 0) {
    throw new Error("Input stock opname tidak valid");
  }

  const actorId = await getActorUserId();

  const batch = await prisma.itemBatch.findUnique({ where: { id: itemBatchId } });
  if (!batch) throw new Error("Batch tidak ditemukan");

  const diff = physicalQty - batch.qtyAvailable;
  if (diff === 0) return;

  const now = new Date();
  const opnameNumber = `SO/${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}/${Math.floor(1000 + Math.random() * 9000)}`;

  await prisma.$transaction(async (tx) => {
    const opname = await tx.stockOpname.create({
      data: {
        opnameNumber,
        opnameDate: now,
        status: "approved",
        notes: reason,
        createdBy: actorId,
        approvedBy: actorId,
        approvedAt: now,
        items: {
          create: {
            itemBatchId: batch.id,
            systemQty: batch.qtyAvailable,
            physicalQty,
            differenceQty: diff,
            reason,
          },
        },
      },
    });

    await recordStockMovement(tx, {
      itemBatchId: batch.id,
      movementType: diff > 0 ? "ADJUSTMENT_IN" : "ADJUSTMENT_OUT",
      qtyChange: diff,
      referenceType: "stock_opname",
      referenceId: opname.id,
      referenceNumber: opname.opnameNumber,
      notes: reason,
      createdBy: actorId,
    });
  });

  revalidatePath("/opname");
  revalidatePath("/stok");
  revalidatePath("/kartu-stok");
  revalidatePath("/");
}
