import { Download, FileSpreadsheet, Wallet, Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const [fundingSources, facilities] = await Promise.all([
    prisma.fundingSource.findMany({
      include: {
        itemBatches: {
          where: { status: "active", qtyAvailable: { gt: 0 } },
        },
      },
      orderBy: { code: "asc" },
    }),
    prisma.healthFacility.findMany({
      include: {
        distributions: {
          include: { items: true },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  const fundingSummary = fundingSources.map((fs) => {
    const batchCount = fs.itemBatches.length;
    const totalQty = fs.itemBatches.reduce((s, b) => s + b.qtyAvailable, 0);
    const totalValue = fs.itemBatches.reduce(
      (s, b) => s + b.qtyAvailable * b.unitPrice,
      0
    );
    return { ...fs, batchCount, totalQty, totalValue };
  });

  const grandInventoryValue = fundingSummary.reduce((s, f) => s + f.totalValue, 0);

  const facilitySummary = facilities.map((fac) => {
    const sbbkCount = fac.distributions.length;
    const totalValue = fac.distributions.reduce(
      (s, d) => s + d.items.reduce((si, it) => si + it.subtotal, 0),
      0
    );
    return { ...fac, sbbkCount, totalValue };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Laporan &amp; Ekspor Data IFK
        </h1>
        <p className="text-sm text-slate-500">
          Unduh laporan format CSV siap buka di Microsoft Excel untuk pelaporan Dinkes.
        </p>
      </div>

      {/* Tombol Ekspor CSV */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <a
          href="/api/export/stok"
          className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs transition hover:bg-emerald-100/70"
        >
          <div>
            <p className="text-sm font-bold text-emerald-950">Stok &amp; Batch Aktif</p>
            <p className="text-xs text-emerald-700">Urutan FEFO + Nilai Aset</p>
          </div>
          <Download className="h-5 w-5 text-emerald-700" />
        </a>

        <a
          href="/api/export/mutasi"
          className="flex items-center justify-between rounded-2xl border border-sky-200 bg-sky-50/70 p-4 shadow-xs transition hover:bg-sky-100/70"
        >
          <div>
            <p className="text-sm font-bold text-sky-950">Kartu Stok (Mutasi)</p>
            <p className="text-xs text-sky-700">Audit Trail Lengkap</p>
          </div>
          <FileSpreadsheet className="h-5 w-5 text-sky-700" />
        </a>

        <a
          href="/api/export/distribusi"
          className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/70 p-4 shadow-xs transition hover:bg-violet-100/70"
        >
          <div>
            <p className="text-sm font-bold text-violet-950">Rekap Distribusi SBBK</p>
            <p className="text-xs text-violet-700">Per Puskesmas &amp; Batch</p>
          </div>
          <Download className="h-5 w-5 text-violet-700" />
        </a>
      </div>

      {/* Nilai Persediaan per Sumber Anggaran */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-slate-900">
              Nilai Persediaan Aktif per Sumber Anggaran
            </h2>
          </div>
          <span className="text-sm font-bold text-emerald-700">
            {formatCurrency(grandInventoryValue)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {fundingSummary.map((fs) => (
            <div
              key={fs.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
            >
              <p className="font-mono text-xs font-bold text-emerald-700">{fs.code}</p>
              <p className="truncate text-sm font-semibold text-slate-900">{fs.name}</p>
              <p className="mt-2 text-base font-bold text-slate-900">
                {formatCurrency(fs.totalValue)}
              </p>
              <p className="text-[11px] text-slate-500">
                {fs.batchCount} batch &bull; {formatNumber(fs.totalQty)} unit
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Rekap Distribusi per Puskesmas */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <Building2 className="h-4 w-4 text-sky-700" />
          <h2 className="text-base font-bold text-slate-900">
            Rekap Distribusi SBBK per Puskesmas / Unit
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {facilitySummary.map((fac) => (
            <div
              key={fac.id}
              className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{fac.name}</p>
                <p className="text-xs text-slate-500">
                  {fac.code} &bull; {fac.sbbkCount} dokumen SBBK
                </p>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {formatCurrency(fac.totalValue)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
