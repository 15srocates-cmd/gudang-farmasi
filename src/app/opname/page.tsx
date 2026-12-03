import { ClipboardCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatNumber } from "@/lib/format";
import { recordQuickOpnameAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function StockOpnamePage() {
  const [batches, opnames] = await Promise.all([
    prisma.itemBatch.findMany({
      where: { status: { in: ["active", "empty"] } },
      include: {
        item: { include: { unit: true } },
        storageLocation: true,
        fundingSource: true,
      },
      orderBy: [{ item: { name: "asc" } }, { expiredDate: "asc" }],
    }),
    prisma.stockOpname.findMany({
      include: {
        items: {
          include: { itemBatch: { include: { item: { include: { unit: true } } } } },
        },
      },
      orderBy: { opnameDate: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Stock Opname (Penyesuaian Fisik)
        </h1>
        <p className="text-sm text-slate-500">
          Cocokkan stok fisik di rak dengan sistem. Selisih otomatis tercatat ke Kartu Stok.
        </p>
      </div>

      {/* Form Opname Cepat per Batch */}
      <form
        action={recordQuickOpnameAction}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-emerald-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Input Hasil Hitung Fisik Batch
          </h2>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Pilih Batch Obat / BMHP *
            </label>
            <select
              name="itemBatchId"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.item.name} | Batch {b.batchNumber} (Sistem:{" "}
                  {formatNumber(b.qtyAvailable)} {b.item.unit.name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Jumlah Fisik Hasil Hitung *
            </label>
            <input
              type="number"
              name="physicalQty"
              min={0}
              required
              placeholder="Masukkan qty fisik"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Alasan / Keterangan *
            </label>
            <input
              type="text"
              name="reason"
              required
              placeholder="cth: Opname bulanan, kemasan rusak"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 sm:w-auto"
          >
            Simpan Penyesuaian Opname
          </button>
        </div>
      </form>

      {/* Riwayat Opname */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          Riwayat Penyesuaian Stock Opname ({opnames.length})
        </h2>
        {opnames.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada penyesuaian stock opname.
          </div>
        ) : (
          <div className="space-y-2.5">
            {opnames.map((op) => (
              <div
                key={op.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-900">
                    {op.opnameNumber}
                  </span>
                  <span className="text-slate-500">{formatDate(op.opnameDate)}</span>
                </div>
                {op.items.map((it) => (
                  <div
                    key={it.id}
                    className="mt-2 flex items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {it.itemBatch.item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Batch {it.itemBatch.batchNumber} &bull; Sistem{" "}
                        {formatNumber(it.systemQty)} &rarr; Fisik{" "}
                        {formatNumber(it.physicalQty)} ({it.reason})
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        it.differenceQty >= 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {it.differenceQty >= 0 ? "+" : ""}
                      {formatNumber(it.differenceQty)} {it.itemBatch.item.unit.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
