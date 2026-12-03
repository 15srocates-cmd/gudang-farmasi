"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordStockMovement } from "@/lib/stock-service";
import { getActorUserId } from "@/lib/auth";

const receiptItemSchema = z.object({
  itemId: z.coerce.number().int().positive(),
  storageLocationId: z.coerce.number().int().positive(),
  batchNumber: z.string().trim().min(1, "No. Batch wajib diisi"),
  expiredDate: z.string().min(1, "Tanggal ED wajib diisi"),
  qty: z.coerce.number().int().positive("Qty harus lebih dari 0"),
  unitPrice: z.coerce.number().min(0).default(0),
});

const createReceiptSchema = z.object({
  receiptDate: z.string().min(1),
  supplierId: z.coerce.number().int().positive(),
  fundingSourceId: z.coerce.number().int().positive(),
  invoiceNumber: z.string().trim().min(1, "No. Faktur / BAST wajib diisi"),
  notes: z.string().trim().optional(),
  items: z.array(receiptItemSchema).min(1, "Minimal 1 item obat harus diisi"),
});

function generateDocNumber(prefix: string) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}/${y}${m}${d}/${rand}`;
}

export async function createGoodsReceiptAction(payload: {
  receiptDate: string;
  supplierId: number;
  fundingSourceId: number;
  invoiceNumber: string;
  notes?: string;
  items: Array<{
    itemId: number;
    storageLocationId: number;
    batchNumber: string;
    expiredDate: string;
    qty: number;
    unitPrice: number;
  }>;
}) {
  const parsed = createReceiptSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data penerimaan tidak valid",
    };
  }

  const data = parsed.data;

  const actorId = await getActorUserId();

  const receiptNumber = generateDocNumber("TRM");

  try {
    await prisma.$transaction(async (tx) => {
      const receipt = await tx.goodsReceipt.create({
        data: {
          receiptNumber,
          receiptDate: new Date(data.receiptDate),
          supplierId: data.supplierId,
          fundingSourceId: data.fundingSourceId,
          invoiceNumber: data.invoiceNumber,
          status: "posted",
          notes: data.notes || null,
          createdBy: actorId,
          postedAt: new Date(),
        },
      });

      for (const row of data.items) {
        const normalizedBatch = row.batchNumber.toUpperCase();
        const expDate = new Date(row.expiredDate);
        expDate.setHours(0, 0, 0, 0);

        // Cari atau buat slot batch unik (item + batch + ED + sumber dana + lokasi)
        let batch = await tx.itemBatch.findUnique({
          where: {
            unique_batch_slot: {
              itemId: row.itemId,
              batchNumber: normalizedBatch,
              expiredDate: expDate,
              fundingSourceId: data.fundingSourceId,
              storageLocationId: row.storageLocationId,
            },
          },
        });

        if (!batch) {
          batch = await tx.itemBatch.create({
            data: {
              itemId: row.itemId,
              batchNumber: normalizedBatch,
              expiredDate: expDate,
              fundingSourceId: data.fundingSourceId,
              storageLocationId: row.storageLocationId,
              unitPrice: row.unitPrice,
              qtyAvailable: 0,
              status: "active",
            },
          });
        } else if (row.unitPrice > 0 && batch.unitPrice !== row.unitPrice) {
          batch = await tx.itemBatch.update({
            where: { id: batch.id },
            data: { unitPrice: row.unitPrice },
          });
        }

        await tx.goodsReceiptItem.create({
          data: {
            goodsReceiptId: receipt.id,
            itemId: row.itemId,
            storageLocationId: row.storageLocationId,
            batchNumber: normalizedBatch,
            expiredDate: expDate,
            qty: row.qty,
            unitPrice: row.unitPrice,
            subtotal: row.qty * row.unitPrice,
            itemBatchId: batch.id,
          },
        });

        await recordStockMovement(tx, {
          itemBatchId: batch.id,
          movementType: "IN",
          qtyChange: row.qty,
          referenceType: "goods_receipt",
          referenceId: receipt.id,
          referenceNumber: receipt.receiptNumber,
          notes: `Faktur/BAST: ${data.invoiceNumber}`,
          createdBy: actorId,
        });
      }
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menyimpan penerimaan",
    };
  }

  revalidatePath("/penerimaan");
  revalidatePath("/stok");
  revalidatePath("/kartu-stok");
  revalidatePath("/");
  redirect("/penerimaan");
}
