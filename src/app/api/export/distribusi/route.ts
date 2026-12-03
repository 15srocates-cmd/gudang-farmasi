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
  const items = await prisma.distributionItem.findMany({
    include: {
      distribution: { include: { healthFacility: true } },
      item: { include: { unit: true } },
      itemBatch: { include: { fundingSource: true } },
    },
    orderBy: [{ distribution: { distributionDate: "desc" } }, { id: "desc" }],
    take: 2000,
  });

  const headers = [
    "No. SBBK",
    "Tanggal Distribusi",
    "Puskesmas / Unit",
    "Status SBBK",
    "Kode Obat",
    "Nama Obat",
    "No. Batch",
    "Tanggal ED",
    "Sumber Dana",
    "Qty",
    "Satuan",
    "Harga Satuan",
    "Subtotal",
  ];

  const rows = items.map((it) => [
    it.distribution.sbbkNumber,
    it.distribution.distributionDate.toISOString().slice(0, 10),
    it.distribution.healthFacility.name,
    it.distribution.status,
    it.item.code,
    it.item.name,
    it.itemBatch.batchNumber,
    it.itemBatch.expiredDate.toISOString().slice(0, 10),
    it.itemBatch.fundingSource.code,
    it.qty,
    it.item.unit.name,
    it.unitPrice,
    it.subtotal,
  ]);

  const csv =
    "\uFEFF" +
    [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");

  const filename = `rekap-distribusi-sbbk-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
