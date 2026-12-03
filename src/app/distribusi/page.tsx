import Link from "next/link";
import { Plus, FileSpreadsheet, Truck, Printer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { GenerateSbbkButton } from "./GenerateSbbkButton";

export const dynamic = "force-dynamic";

const MONTHS = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export default async function DistribusiPage() {
  const [lplpos, distributions] = await Promise.all([
    prisma.lplpoReport.findMany({
      include: {
        healthFacility: true,
        items: { include: { item: { include: { unit: true } } } },
        distributions: { select: { id: true, sbbkNumber: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 30,
    }),
    prisma.distribution.findMany({
      include: {
        healthFacility: true,
        items: true,
      },
      orderBy: [{ distributionDate: "desc" }, { id: "desc" }],
      take: 30,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            LPLPO &amp; Distribusi SBBK
          </h1>
          <p className="text-sm text-slate-500">
            Input rekap LPLPO Puskesmas lalu terbitkan SBBK otomatis berbasis FEFO.
          </p>
        </div>
        <Link
          href="/distribusi/lplpo/baru"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Input LPLPO Baru
        </Link>
      </div>

      {/* Bagian 1: Daftar LPLPO */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
          <h2 className="text-base font-bold text-slate-900">
            Rekap LPLPO Puskesmas ({lplpos.length})
          </h2>
        </div>

        {lplpos.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada LPLPO tercatat. Klik &ldquo;Input LPLPO Baru&rdquo; untuk memulai.
          </div>
        ) : (
          <div className="space-y-3">
            {lplpos.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {rep.lplpoNumber}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                        {rep.requestType}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          rep.status === "completed" || rep.status === "distributed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-800">
                      {rep.healthFacility.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Periode: {MONTHS[rep.periodMonth]} {rep.periodYear} &bull;{" "}
                      {rep.items.length} jenis obat
                    </p>
                  </div>

                  <div className="shrink-0">
                    {rep.distributions.length > 0 ? (
                      <Link
                        href={`/distribusi/sbbk/${rep.distributions[0].id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Lihat SBBK ({rep.distributions[0].sbbkNumber})
                      </Link>
                    ) : (
                      <GenerateSbbkButton lplpoId={rep.id} />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bagian 2: Daftar SBBK */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-sky-700" />
          <h2 className="text-base font-bold text-slate-900">
            Riwayat SBBK — Surat Bukti Barang Keluar ({distributions.length})
          </h2>
        </div>

        {distributions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada SBBK diterbitkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {distributions.map((dist) => {
              const total = dist.items.reduce((s, it) => s + it.subtotal, 0);
              return (
                <Link
                  key={dist.id}
                  href={`/distribusi/sbbk/${dist.id}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-emerald-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-bold text-slate-900">
                        {dist.sbbkNumber}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-700">
                        {dist.healthFacility.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(dist.distributionDate)} &bull; {dist.items.length} batch
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        dist.status === "received"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {dist.status === "received" ? "Diterima" : "Dikirim"}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <span className="font-semibold text-emerald-700">
                      Buka &amp; Cetak SBBK &rarr;
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
