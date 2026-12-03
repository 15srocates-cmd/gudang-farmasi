import Link from "next/link";
import { Plus, ArrowDownToLine, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PenerimaanListPage() {
  const receipts = await prisma.goodsReceipt.findMany({
    include: {
      supplier: true,
      fundingSource: true,
      items: {
        include: { item: { include: { unit: true } } },
      },
    },
    orderBy: [{ receiptDate: "desc" }, { id: "desc" }],
    take: 50,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Penerimaan Barang Masuk
          </h1>
          <p className="text-sm text-slate-500">
            Riwayat barang masuk dari PBF, Dropping Kemenkes, Provinsi, &amp; Hibah.
          </p>
        </div>
        <Link
          href="/penerimaan/baru"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Input Penerimaan Baru
        </Link>
      </div>

      {receipts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ArrowDownToLine className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            Belum ada transaksi penerimaan barang
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Klik tombol &ldquo;Input Penerimaan Baru&rdquo; untuk mencatat faktur atau BAST.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {receipts.map((rec) => {
            const total = rec.items.reduce((s, it) => s + it.subtotal, 0);
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-emerald-700" />
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {rec.receiptNumber}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                        {rec.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {rec.supplier.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Faktur: <span className="font-medium">{rec.invoiceNumber}</span> &bull;{" "}
                      {formatDate(rec.receiptDate)} &bull; Dana:{" "}
                      <span className="font-semibold text-emerald-700">
                        {rec.fundingSource.code}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-slate-900">
                      {formatCurrency(total)}
                    </p>
                    <p className="text-xs text-slate-500">{rec.items.length} item batch</p>
                  </div>
                </div>

                <div className="mt-3 divide-y divide-slate-100 rounded-xl bg-slate-50 px-3 py-1 text-xs">
                  {rec.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">
                          {it.item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Batch {it.batchNumber} &bull; ED {formatDate(it.expiredDate)}
                        </p>
                      </div>
                      <p className="shrink-0 font-bold text-emerald-700">
                        +{formatNumber(it.qty)} {it.item.unit.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
