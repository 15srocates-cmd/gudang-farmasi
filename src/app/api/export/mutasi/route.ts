import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function csvCell(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  const movements = await prisma.stockMovement.findMany({
    include: {
      item: { include: { unit: true } },
      batch: { include: { fundingSource: true } },
      creator: true,
    },
    orderBy: [{ movedAt: "desc" }, { id: "desc" }],
    take: 2000,
  });

  const headers = [
    "Tanggal",
    "No. Dokumen",
    "Jenis Mutasi",
    "Kode Obat",
    "Nama Obat",
    "No. Batch",
    "Sumber Dana",
    "Perubahan Qty",
    "Saldo Sebelum",
    "Saldo Sesudah",
    "Satuan",
    "Petugas",
    "Catatan",
  ];

  const rows = movements.map((m) => [
    m.movedAt.toISOString().slice(0, 19).replace("T", " "),
    m.referenceNumber,
    m.movementType,
    m.item.code,
    m.item.name,
    m.batch.batchNumber,
    m.batch.fundingSource.code,
    m.qtyChange,
    m.balanceBefore,
    m.balanceAfter,
    m.item.unit.name,
    m.creator.name,
    m.notes ?? "",
  ]);

  const csv =
    "\uFEFF" +
    [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");

  const filename = `kartu-stok-ifk-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
