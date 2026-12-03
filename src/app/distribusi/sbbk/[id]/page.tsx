import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { markSbbkReceivedAction } from "../../actions";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";

export default async function SbbkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const distId = Number(id);
  if (!distId) notFound();

  const dist = await prisma.distribution.findUnique({
    where: { id: distId },
    include: {
      healthFacility: true,
      lplpoReport: true,
      creator: true,
      items: {
        include: {
          item: { include: { unit: true } },
          itemBatch: {
            include: { fundingSource: true, storageLocation: true },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!dist) notFound();

  const totalValue = dist.items.reduce((s, it) => s + it.subtotal, 0);

  return (
    <div className="space-y-5">
      {/* Top Action Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/distribusi"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              Detail &amp; Cetak SBBK
            </h1>
            <p className="text-xs text-slate-500">
              Dokumen Surat Bukti Barang Keluar (Alokasi Batch FEFO)
            </p>
          </div>
        </div>
        <PrintButton />
      </div>

      {/* Printable SBBK Sheet */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="border-b-2 border-slate-900 pb-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
            Pemerintah Kabupaten Sukabumi &bull; Dinas Kesehatan
          </p>
          <h2 className="text-lg font-extrabold uppercase tracking-wide text-slate-900 sm:text-xl">
            UPTD Gudang Farmasi Kabupaten Sukabumi
          </h2>
          <p className="mt-1 text-sm font-bold text-emerald-800 print:text-slate-900">
            SURAT BUKTI BARANG KELUAR (SBBK)
          </p>
        </div>

        {/* Metadata */}
        <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            <p>
              <span className="text-slate-500">No. SBBK:</span>{" "}
              <span className="font-mono font-bold text-slate-900">
                {dist.sbbkNumber}
              </span>
            </p>
            <p>
              <span className="text-slate-500">Tanggal Kirim:</span>{" "}
              <span className="font-semibold text-slate-900">
                {formatDate(dist.distributionDate)}
              </span>
            </p>
            {dist.lplpoReport && (
              <p>
                <span className="text-slate-500">Ref. LPLPO:</span>{" "}
                <span className="font-mono font-semibold text-slate-900">
                  {dist.lplpoReport.lplpoNumber}
                </span>
              </p>
            )}
          </div>
          <div className="space-y-1 sm:text-right">
            <p>
              <span className="text-slate-500">Tujuan Unit:</span>{" "}
              <span className="font-bold text-slate-900">
                {dist.healthFacility.name}
              </span>
            </p>
            {dist.healthFacility.district && (
              <p className="text-xs text-slate-500">{dist.healthFacility.district}</p>
            )}
            <p>
              <span className="text-slate-500">Status:</span>{" "}
              <span className="font-bold uppercase text-emerald-700">
                {dist.status === "received"
                  ? `Diterima (${dist.recipientName})`
                  : "Dikirim"}
              </span>
            </p>
          </div>
        </div>

        {/* Table of Allocated FEFO Batches */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-y border-slate-300 bg-slate-50 text-xs font-bold uppercase text-slate-700">
                <th className="px-3 py-2.5">No</th>
                <th className="px-3 py-2.5">Nama Obat / BMHP</th>
                <th className="px-3 py-2.5">No. Batch &amp; ED</th>
                <th className="px-3 py-2.5">Sumber / Rak</th>
                <th className="px-3 py-2.5 text-right">Qty</th>
                <th className="px-3 py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dist.items.map((it, idx) => (
                <tr key={it.id}>
                  <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-900">{it.item.name}</p>
                    <p className="text-[11px] text-slate-500">{it.item.code}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-mono font-semibold text-slate-800">
                      {it.itemBatch.batchNumber}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      ED: {formatDate(it.itemBatch.expiredDate)}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-slate-600">
                    <p>{it.itemBatch.fundingSource.code}</p>
                    <p className="text-[11px] text-slate-400">
                      {it.itemBatch.storageLocation.code}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                    {formatNumber(it.qty)} {it.item.unit.name}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                    {formatCurrency(it.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold">
                <td colSpan={5} className="px-3 py-3 text-right text-slate-900">
                  Total Nilai Distribusi
                </td>
                <td className="px-3 py-3 text-right text-slate-900">
                  {formatCurrency(totalValue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Signature Block */}
        <div className="mt-10 grid grid-cols-2 gap-6 text-center text-xs sm:text-sm">
          <div>
            <p className="text-slate-600">Yang Menyerahkan,</p>
            <p className="font-semibold text-slate-900">Petugas Gudang IFK</p>
            <div className="h-16" />
            <p className="font-bold underline">{dist.creator.name}</p>
            {dist.creator.nip && (
              <p className="text-xs text-slate-500">NIP. {dist.creator.nip}</p>
            )}
          </div>
          <div>
            <p className="text-slate-600">Yang Menerima,</p>
            <p className="font-semibold text-slate-900">{dist.healthFacility.name}</p>
            <div className="h-16" />
            <p className="font-bold underline">
              {dist.recipientName || dist.healthFacility.picName || "( .................... )"}
            </p>
          </div>
        </div>
      </div>

      {/* Konfirmasi Penerimaan (hidden when printing) */}
      {dist.status !== "received" && (
        <form
          action={markSbbkReceivedAction}
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 print:hidden sm:p-5"
        >
          <input type="hidden" name="id" value={dist.id} />
          <h3 className="text-sm font-bold text-emerald-900">
            Konfirmasi Penerimaan Barang oleh Puskesmas
          </h3>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              name="recipientName"
              required
              defaultValue={dist.healthFacility.picName ?? ""}
              placeholder="Nama petugas penerima di Puskesmas"
              className="flex-1 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4" /> Tandai Sudah Diterima
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
