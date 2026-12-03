import { prisma } from "@/lib/prisma";
import { MOVEMENT_TYPES } from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function KartuStokPage({
  searchParams,
}: {
  searchParams: Promise<{ itemId?: string; type?: string }>;
}) {
  const { itemId, type } = await searchParams;
  const parsedItemId = itemId ? Number(itemId) : undefined;

  const [items, movements] = await Promise.all([
    prisma.item.findMany({ orderBy: { name: "asc" } }),
    prisma.stockMovement.findMany({
      where: {
        ...(parsedItemId ? { itemId: parsedItemId } : {}),
        ...(type ? { movementType: type } : {}),
      },
      include: {
        item: { include: { unit: true } },
        batch: { include: { fundingSource: true } },
        creator: true,
      },
      orderBy: [{ movedAt: "desc" }, { id: "desc" }],
      take: 100,
    }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Kartu Stok (Buku Besar Mutasi)
        </h1>
        <p className="text-sm text-slate-500">
          Catatan riwayat keluar-masuk stok bersifat <em>immutable</em> untuk jejak audit.
        </p>
      </div>

      {/* Filter */}
      <form
        method="GET"
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-3 sm:p-4"
      >
        <select
          name="itemId"
          defaultValue={itemId ?? ""}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Semua Obat / BMHP</option>
          {items.map((it) => (
            <option key={it.id} value={it.id}>
              {it.code} — {it.name}
            </option>
          ))}
        </select>

        <select
          name="type"
          defaultValue={type ?? ""}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Semua Jenis Mutasi</option>
          {Object.entries(MOVEMENT_TYPES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Terapkan Filter
        </button>
      </form>

      {/* Mobile Cards */}
      <div className="space-y-2.5 md:hidden">
        {movements.map((m) => {
          const isPositive = m.qtyChange >= 0;
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {m.item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Batch {m.batch.batchNumber} &bull; {m.referenceNumber}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isPositive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {isPositive ? "+" : ""}
                  {formatNumber(m.qtyChange)} {m.item.unit.name}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  Saldo: {formatNumber(m.balanceBefore)} &rarr;{" "}
                  <strong className="text-slate-800">
                    {formatNumber(m.balanceAfter)}
                  </strong>
                </span>
                <span>{formatDate(m.movedAt)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Obat &amp; Batch</th>
                <th className="px-4 py-3">No. Dokumen / Jenis</th>
                <th className="px-4 py-3 text-right">Mutasi</th>
                <th className="px-4 py-3 text-right">Saldo Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((m) => {
                const isPositive = m.qtyChange >= 0;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(m.movedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.item.name}</p>
                      <p className="text-xs text-slate-500">
                        Batch {m.batch.batchNumber} &bull; {m.batch.fundingSource.code}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-mono font-semibold text-slate-800">
                        {m.referenceNumber}
                      </p>
                      <p className="text-slate-500">
                        {MOVEMENT_TYPES[m.movementType as keyof typeof MOVEMENT_TYPES] ??
                          m.movementType}
                        {m.notes ? ` — ${m.notes}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isPositive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {isPositive ? "+" : ""}
                        {formatNumber(m.qtyChange)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      <p className="font-bold text-slate-900">
                        {formatNumber(m.balanceAfter)} {m.item.unit.name}
                      </p>
                      <p className="text-slate-400">
                        dari {formatNumber(m.balanceBefore)}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
