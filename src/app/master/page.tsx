import Link from "next/link";
import {
  Pill,
  Building2,
  SlidersHorizontal,
  ChevronRight,
  History,
  ClipboardCheck,
  Flame,
  BarChart3,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MasterHubPage() {
  const [itemCount, facilityCount, fundingCount, locationCount, supplierCount] =
    await Promise.all([
      prisma.item.count(),
      prisma.healthFacility.count(),
      prisma.fundingSource.count(),
      prisma.storageLocation.count(),
      prisma.supplier.count(),
    ]);

  const menus = [
    {
      href: "/master/obat",
      title: "Master Obat & BMHP",
      desc: "Kelola katalog obat, vaksin, BMHP, satuan, dan batas buffer stock.",
      badge: `${itemCount} item`,
      icon: Pill,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      href: "/master/puskesmas",
      title: "Puskesmas & Unit Penerima",
      desc: "Daftar Puskesmas, Pustu, dan unit tujuan distribusi LPLPO / SBBK.",
      badge: `${facilityCount} unit`,
      icon: Building2,
      color: "bg-sky-50 text-sky-700",
    },
    {
      href: "/master/referensi",
      title: "Sumber Dana, Rak & Supplier",
      desc: `${fundingCount} sumber anggaran, ${locationCount} lokasi rak, ${supplierCount} supplier/PBF.`,
      badge: "Referensi IFK",
      icon: SlidersHorizontal,
      color: "bg-amber-50 text-amber-700",
    },
    {
      href: "/kartu-stok",
      title: "Kartu Stok (Riwayat Mutasi)",
      desc: "Jejak audit keluar-masuk obat per batch, faktur, SBBK, dan opname.",
      badge: "Audit Trail",
      icon: History,
      color: "bg-violet-50 text-violet-700",
    },
    {
      href: "/opname",
      title: "Stock Opname",
      desc: "Penyesuaian stok fisik rak vs sistem dengan pencatatan selisih otomatis.",
      badge: "Kontrol Stok",
      icon: ClipboardCheck,
      color: "bg-rose-50 text-rose-700",
    },
    {
      href: "/pemusnahan",
      title: "Karantina & Pemusnahan ED",
      desc: "Kunci batch rusak/ED ke karantina dan terbitkan Berita Acara Pemusnahan.",
      badge: "CDOB / ED",
      icon: Flame,
      color: "bg-orange-50 text-orange-700",
    },
    {
      href: "/laporan",
      title: "Laporan & Ekspor Excel (CSV)",
      desc: "Rekap nilai per sumber dana, distribusi Puskesmas, dan unduh CSV.",
      badge: "Pelaporan",
      icon: BarChart3,
      color: "bg-teal-50 text-teal-700",
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Master Data IFK</h1>
        <p className="text-sm text-slate-500">
          Kelola data acuan sebelum mencatat transaksi penerimaan dan distribusi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {menus.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${m.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {m.badge}
                  </span>
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                  {m.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{m.desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center text-xs font-semibold text-emerald-700">
                Buka Modul <ChevronRight className="ml-0.5 h-4 w-4" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
