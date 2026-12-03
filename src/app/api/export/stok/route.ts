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
  const batches = await prisma.itemBatch.findMany({
    where: { qtyAvailable: { gt: 0 } },
    include: {
      item: { include: { category: true, unit: true } },
      fundingSource: true,
      storageLocation: true,
    },
    orderBy: [{ expiredDate: "asc" }, { item: { name: "asc" } }],
  });

  const headers = [
    "Kode Obat",
    "Nama Obat / BMHP",
    "Kategori",
    "No. Batch",
    "Tanggal ED",
    "Sumber Dana",
    "Lokasi Rak",
    "Status",
    "Qty Tersedia",
    "Satuan",
    "Harga Satuan",
    "Nilai Persediaan",
  ];

  const rows = batches.map((b) => [
    b.item.code,
    b.item.name,
    b.item.category.name,
    b.batchNumber,
    b.expiredDate.toISOString().slice(0, 10),
    b.fundingSource.name,
    b.storageLocation.name,
    b.status,
    b.qtyAvailable,
    b.item.unit.name,
    b.unitPrice,
    b.qtyAvailable * b.unitPrice,
  ]);

  const csv =
    "\uFEFF" +
    [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");

  const filename = `laporan-stok-ifk-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
