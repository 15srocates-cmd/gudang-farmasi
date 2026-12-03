import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { LplpoForm } from "./LplpoForm";

export const dynamic = "force-dynamic";

export default async function LplpoBaruPage() {
  const [items, facilities] = await Promise.all([
    prisma.item.findMany({
      where: { isActive: true },
      include: {
        unit: true,
        batches: {
          where: {
            status: "active",
            qtyAvailable: { gt: 0 },
            expiredDate: { gt: new Date() },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.healthFacility.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/distribusi"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Input Rekap LPLPO Puskesmas
          </h1>
          <p className="text-sm text-slate-500">
            Setelah disimpan, Anda dapat menerbitkan SBBK otomatis (FEFO) dalam 1 klik.
          </p>
        </div>
      </div>

      <LplpoForm
        items={items.map((i) => ({
          id: i.id,
          code: i.code,
          name: i.name,
          unitName: i.unit.name,
          availableQty: i.batches.reduce((s, b) => s + b.qtyAvailable, 0),
        }))}
        facilities={facilities.map((f) => ({ id: f.id, code: f.code, name: f.name }))}
      />
    </div>
  );
}
