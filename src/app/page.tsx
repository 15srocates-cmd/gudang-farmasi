import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  Building2,
  Clock,
  Pill,
  Snowflake,
  TrendingDown,
  Wallet,
  ChevronRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber, getExpiryBadge } from "@/lib/format";
import { ED_WARNING_DAYS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [items, activeBatches, facilityCount] = await Promise.all([
    prisma.item.findMany({
      where: { isActive: true },
      include: {
        unit: true,
        category: true,
        batches: {
          where: { status: "active", qtyAvailable: { gt: 0 } },
        },
      },
    }),
    prisma.itemBatch.findMany({
      where: { status: "active", qtyAvailable: { gt: 0 } },
      include: {
        item: { include: { unit: true } },
        fundingSource: true,
        storageLocation: true,
      },
      orderBy: { expiredDate: "asc" },
    }),
    prisma.healthFacility.count({ where: { isActive: true } }),
  ]);

  const totalInventoryValue = activeBatches.reduce(
    (sum, b) => sum + b.qtyAvailable * b.unitPrice,
    0
  );

  const nearExpiryBatches = activeBatches.filter((b) => {
    const badge = getExpiryBadge(b.expiredDate);
    return badge.days <= ED_WARNING_DAYS.WARNING;
  });

  const lowStockItems = items
    .map((item) => {
      const totalQty = item.batches.reduce((s, b) => s + b.qtyAvailable, 0);
      return { ...item, totalQty };
    })
    .filter((item) => item.totalQty < item.minStock)
    .sort((a, b) => a.totalQty - b.totalQty);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Dashboard Gudang Farmasi IFK
          </h1>
          <p className="text-sm text-slate-500">
            Ringkasan stok real-time, prioritas FEFO, dan peringatan buffer stock.
          </p>
        </div>
        <div className="hidden sm:flex sm:gap-2">
          <Link
            href="/stok"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
          >
            <Boxes className="h-4 w-4" />
            Cek Stok &amp; Batch
          </Link>
        </div>
      </div>

      {/* KPI Grid (2 cols on mobile, 4 cols on desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Nilai Persediaan</span>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 truncate text-lg font-bold text-slate-900 sm:text-xl">
            {formatCurrency(totalInventoryValue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {activeBatches.length} batch aktif
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Item Obat &amp; BMHP</span>
            <Pill className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
            {formatNumber(items.length)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Melayani {facilityCount} Puskesmas/Unit
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-800">Mendekati ED (&le;6 Bln)</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-lg font-bold text-amber-900 sm:text-xl">
            {nearExpiryBatches.length} Batch
          </p>
          <p className="mt-1 text-[11px] text-amber-700">Prioritaskan distribusi FEFO</p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-800">Stok Di Bawah Min</span>
            <TrendingDown className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-lg font-bold text-rose-900 sm:text-xl">
            {lowStockItems.length} Item
          </p>
          <p className="mt-1 text-[11px] text-rose-700">Perlu pengadaan / dropping</p>
        </div>
      </div>

      {/* Quick Actions (Mobile-friendly big buttons) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/stok"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-emerald-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Boxes className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Cek Stok</p>
            <p className="truncate text-xs text-slate-500">Batch &amp; ED</p>
          </div>
        </Link>

        <Link
          href="/master/obat"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-emerald-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Pill className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Master Obat</p>
            <p className="truncate text-xs text-slate-500">Obat &amp; BMHP</p>
          </div>
        </Link>

        <Link
          href="/master/puskesmas"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-emerald-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Puskesmas</p>
            <p className="truncate text-xs text-slate-500">{facilityCount} unit aktif</p>
          </div>
        </Link>

        <Link
          href="/master/referensi"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-emerald-300"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Snowflake className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Rak &amp; Dana</p>
            <p className="truncate text-xs text-slate-500">Referensi IFK</p>
          </div>
        </Link>
      </div>

      {/* Two-Column Alerts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Near Expiry Batches */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Prioritas FEFO (Mendekati ED)
              </h2>
            </div>
            <Link
              href="/stok?filter=near_ed"
              className="inline-flex items-center text-xs font-semibold text-emerald-700 hover:underline"
            >
              Semua <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {nearExpiryBatches.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Tidak ada batch yang mendekati kadaluarsa dalam 6 bulan ke depan.
              </p>
            ) : (
              nearExpiryBatches.slice(0, 5).map((batch) => {
                const badge = getExpiryBadge(batch.expiredDate);
                return (
                  <div
                    key={batch.id}
                    className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {batch.item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Batch <span className="font-mono font-medium">{batch.batchNumber}</span>{" "}
                        &bull; {batch.storageLocation.code} &bull; {batch.fundingSource.code}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          badge.tone === "danger"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {badge.label}
                      </span>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {formatNumber(batch.qtyAvailable)} {batch.item.unit.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        ED: {formatDate(batch.expiredDate)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Low Stock Alert */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Stok Di Bawah Buffer (Min Stok)
              </h2>
            </div>
            <Link
              href="/master/obat"
              className="inline-flex items-center text-xs font-semibold text-emerald-700 hover:underline"
            >
              Kelola <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {lowStockItems.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Semua item berada di atas batas minimum stok.
              </p>
            ) : (
              lowStockItems.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.code} &bull; Min: {formatNumber(item.minStock)} {item.unit.name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                      {formatNumber(item.totalQty)} {item.unit.name}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
