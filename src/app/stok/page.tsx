import Link from "next/link";
import { Search, Snowflake, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber, getExpiryBadge } from "@/lib/format";
import { ED_WARNING_DAYS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function StokPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const filter = params.filter ?? "all";

  const batches = await prisma.itemBatch.findMany({
    where: {
      qtyAvailable: { gt: 0 },
      ...(q
        ? {
            OR: [
              { batchNumber: { contains: q } },
              { item: { name: { contains: q } } },
              { item: { code: { contains: q } } },
            ],
          }
        : {}),
    },
    include: {
      item: { include: { unit: true, category: true } },
      fundingSource: true,
      storageLocation: true,
    },
    orderBy: [{ expiredDate: "asc" }, { item: { name: "asc" } }],
  });

  const filtered = batches.filter((b) => {
    const badge = getExpiryBadge(b.expiredDate);
    if (filter === "critical") return badge.days <= ED_WARNING_DAYS.CRITICAL;
    if (filter === "near_ed") return badge.days <= ED_WARNING_DAYS.WARNING;
    if (filter === "cold_chain") return b.item.isColdChain;
    return true;
  });

  const filters = [
    { key: "all", label: "Semua Batch" },
    { key: "critical", label: "Kritis ≤3 Bln" },
    { key: "near_ed", label: "Waspada ≤6 Bln" },
    { key: "cold_chain", label: "Cold Chain" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Stok &amp; Batch Aktif (Urutan FEFO)
        </h1>
        <p className="text-sm text-slate-500">
          Diurutkan otomatis dari tanggal kadaluarsa (ED) terdekat.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
        <form method="GET" className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari nama obat, kode, atau no. batch..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = filter === f.key;
            const href =
              f.key === "all"
                ? q
                  ? `/stok?q=${encodeURIComponent(q)}`
                  : "/stok"
                : `/stok?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
            return (
              <Link
                key={f.key}
                href={href}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Tidak ada batch yang cocok dengan filter.
          </div>
        ) : (
          filtered.map((b) => {
            const badge = getExpiryBadge(b.expiredDate);
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{b.item.name}</p>
                    <p className="text-xs text-slate-500">
                      {b.item.code} &bull; {b.item.category.name}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      badge.tone === "danger"
                        ? "bg-rose-100 text-rose-800"
                        : badge.tone === "warning"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <span className="text-slate-400">No. Batch</span>
                    <p className="font-mono font-semibold text-slate-800">{b.batchNumber}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Kadaluarsa (ED)</span>
                    <p className="font-semibold text-slate-800">{formatDate(b.expiredDate)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Lokasi Rak</span>
                    <p className="font-medium text-slate-700">{b.storageLocation.name}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Sumber Dana</span>
                    <p className="font-medium text-slate-700">{b.fundingSource.code}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {b.item.isColdChain && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                        <Snowflake className="h-3 w-3" /> Cold Chain
                      </span>
                    )}
                    {(b.item.isNarcotic || b.item.isPsychotropic) && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-purple-100 px-2 py-0.5 text-[11px] font-semibold text-purple-800">
                        <ShieldAlert className="h-3 w-3" /> Khusus
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-emerald-700">
                      {formatNumber(b.qtyAvailable)} {b.item.unit.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      @ {formatCurrency(b.unitPrice)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View (>= md) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Obat / BMHP</th>
                <th className="px-4 py-3">Batch &amp; ED</th>
                <th className="px-4 py-3">Rak / Sumber</th>
                <th className="px-4 py-3 text-right">Stok Tersedia</th>
                <th className="px-4 py-3 text-right">Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada batch yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const badge = getExpiryBadge(b.expiredDate);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{b.item.name}</p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{b.item.code}</span>
                          {b.item.isColdChain && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                              <Snowflake className="h-3 w-3" /> 2–8°C
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold text-slate-800">
                          {b.batchNumber}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-xs text-slate-500">
                            {formatDate(b.expiredDate)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              badge.tone === "danger"
                                ? "bg-rose-100 text-rose-800"
                                : badge.tone === "warning"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium text-slate-800">{b.storageLocation.name}</p>
                        <p className="text-slate-500">{b.fundingSource.name}</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="font-bold text-emerald-700">
                          {formatNumber(b.qtyAvailable)}
                        </p>
                        <p className="text-xs text-slate-500">{b.item.unit.name}</p>
                      </td>
                      <td className="px-4 py-3 text-right text-xs">
                        <p className="font-semibold text-slate-800">
                          {formatCurrency(b.qtyAvailable * b.unitPrice)}
                        </p>
                        <p className="text-slate-400">@{formatCurrency(b.unitPrice)}</p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
