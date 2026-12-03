import { ShieldAlert, Flame, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber, getExpiryBadge } from "@/lib/format";
import { disposeBatchAction, quarantineBatchAction } from "./actions";

export const dynamic = "force-dynamic";

const REASON_LABELS: Record<string, string> = {
  expired: "Kadaluarsa (ED)",
  damaged: "Rusak Fisik / Suhu",
  recalled: "Penarikan (Recall BPOM)",
};

export default async function PemusnahanPage() {
  const [activeBatches, quarantineBatches, disposals] = await Promise.all([
    prisma.itemBatch.findMany({
      where: { status: "active", qtyAvailable: { gt: 0 } },
      include: {
        item: { include: { unit: true } },
        fundingSource: true,
        storageLocation: true,
      },
      orderBy: { expiredDate: "asc" },
    }),
    prisma.itemBatch.findMany({
      where: { status: { in: ["quarantine", "expired"] }, qtyAvailable: { gt: 0 } },
      include: {
        item: { include: { unit: true } },
        fundingSource: true,
        storageLocation: true,
      },
      orderBy: { expiredDate: "asc" },
    }),
    prisma.disposal.findMany({
      include: {
        items: {
          include: {
            itemBatch: { include: { item: { include: { unit: true } } } },
          },
        },
      },
      orderBy: { disposalDate: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Karantina &amp; Pemusnahan Obat (ED / Rusak)
        </h1>
        <p className="text-sm text-slate-500">
          Batch yang dikarantina otomatis terkunci dari distribusi FEFO sebelum dimusnahkan.
        </p>
      </div>

      {/* 1. Pindahkan Batch ke Karantina */}
      <form
        action={quarantineBatchAction}
        className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs sm:p-5"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-700" />
          <h2 className="text-sm font-bold text-amber-950">
            Karantina Batch Aktif (Kunci dari Distribusi)
          </h2>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            name="itemBatchId"
            required
            className="rounded-xl border border-amber-200 bg-white px-3 py-2.5 text-sm sm:col-span-2"
          >
            {activeBatches.map((b) => {
              const badge = getExpiryBadge(b.expiredDate);
              return (
                <option key={b.id} value={b.id}>
                  {b.item.name} | Batch {b.batchNumber} | {badge.label} (
                  {formatNumber(b.qtyAvailable)} {b.item.unit.name})
                </option>
              );
            })}
          </select>
          <input
            type="text"
            name="notes"
            placeholder="Alasan karantina (ED / rusak)"
            className="rounded-xl border border-amber-200 bg-white px-3 py-2.5 text-sm"
          />
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-800 sm:w-auto"
          >
            Pindahkan ke Area Karantina
          </button>
        </div>
      </form>

      {/* 2. Daftar Batch di Karantina (Siap Musnahkan) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-700" />
          <h2 className="text-base font-bold text-slate-900">
            Batch di Area Karantina ({quarantineBatches.length})
          </h2>
        </div>

        {quarantineBatches.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Tidak ada batch di area karantina saat ini.
          </div>
        ) : (
          <div className="space-y-3">
            {quarantineBatches.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-rose-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{b.item.name}</p>
                    <p className="text-xs text-slate-500">
                      Batch <span className="font-mono font-semibold">{b.batchNumber}</span>{" "}
                      &bull; ED {formatDate(b.expiredDate)} &bull; {b.fundingSource.code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-rose-700">
                      {formatNumber(b.qtyAvailable)} {b.item.unit.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Nilai: {formatCurrency(b.qtyAvailable * b.unitPrice)}
                    </p>
                  </div>
                </div>

                <form
                  action={disposeBatchAction}
                  className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-4"
                >
                  <input type="hidden" name="itemBatchId" value={b.id} />
                  <select
                    name="reason"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="expired">Kadaluarsa (ED)</option>
                    <option value="damaged">Rusak Fisik / Suhu</option>
                    <option value="recalled">Recall BPOM</option>
                  </select>
                  <input
                    type="text"
                    name="witnessNotes"
                    placeholder="Saksi BAP (cth: Apoteker PJ & Dinkes)"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2 text-xs font-bold text-white hover:bg-rose-800"
                  >
                    <Flame className="h-3.5 w-3.5" /> Terbitkan BAP Musnah
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Riwayat Berita Acara Pemusnahan */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          Riwayat Berita Acara Pemusnahan ({disposals.length})
        </h2>
        {disposals.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada Berita Acara Pemusnahan tercatat.
          </div>
        ) : (
          <div className="space-y-2.5">
            {disposals.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900">
                    {d.disposalNumber}
                  </span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-800">
                    {REASON_LABELS[d.reason] ?? d.reason}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Tanggal: {formatDate(d.disposalDate)} &bull; Saksi: {d.witnessNotes}
                </p>
                {d.items.map((it) => (
                  <div
                    key={it.id}
                    className="mt-2 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800">
                      {it.itemBatch.item.name} (Batch {it.itemBatch.batchNumber})
                    </span>
                    <span className="font-bold text-rose-700">
                      -{formatNumber(it.qty)} {it.itemBatch.item.unit.name} (
                      {formatCurrency(it.qty * it.unitPrice)})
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
