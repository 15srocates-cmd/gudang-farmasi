import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PenerimaanForm } from "./PenerimaanForm";

export const dynamic = "force-dynamic";

export default async function PenerimaanBaruPage() {
  const [items, suppliers, fundingSources, locations] = await Promise.all([
    prisma.item.findMany({
      where: { isActive: true },
      include: { unit: true },
      orderBy: { name: "asc" },
    }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
    prisma.fundingSource.findMany({ orderBy: { code: "asc" } }),
    prisma.storageLocation.findMany({
      where: { zone: { not: "karantina" } },
      orderBy: { code: "asc" },
    }),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/penerimaan"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Catat Penerimaan Barang Masuk
          </h1>
          <p className="text-sm text-slate-500">
            Stok per batch dan Kartu Stok (IN) otomatis tercatat saat diposting.
          </p>
        </div>
      </div>

      <PenerimaanForm
        items={items.map((i) => ({
          id: i.id,
          code: i.code,
          name: i.name,
          extra: i.unit.name,
        }))}
        suppliers={suppliers.map((s) => ({ id: s.id, code: s.code, name: s.name }))}
        fundingSources={fundingSources.map((f) => ({
          id: f.id,
          code: f.code,
          name: f.name,
        }))}
        locations={locations.map((l) => ({ id: l.id, code: l.code, name: l.name }))}
      />
    </div>
  );
}
