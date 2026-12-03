import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { STORAGE_ZONES, SUPPLIER_TYPES } from "@/lib/constants";
import {
  createFundingSourceAction,
  createStorageLocationAction,
  createSupplierAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function MasterReferensiPage() {
  const [fundingSources, locations, suppliers] = await Promise.all([
    prisma.fundingSource.findMany({ orderBy: { code: "asc" } }),
    prisma.storageLocation.findMany({ orderBy: { code: "asc" } }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/master"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Referensi IFK (Sumber Dana, Rak &amp; Supplier)
          </h1>
          <p className="text-sm text-slate-500">
            Data pendukung pelacakan anggaran, zona suhu penyimpanan, dan rekanan PBF.
          </p>
        </div>
      </div>

      {/* 1. Sumber Dana */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-base font-bold text-slate-900">Sumber Anggaran / Dana</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {fundingSources.map((fs) => (
            <div key={fs.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="font-mono text-xs font-bold text-emerald-700">{fs.code}</p>
              <p className="text-sm font-semibold text-slate-900">{fs.name}</p>
              {fs.description && (
                <p className="mt-0.5 text-xs text-slate-500">{fs.description}</p>
              )}
            </div>
          ))}
        </div>
        <form
          action={createFundingSourceAction}
          className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          <input
            name="code"
            required
            placeholder="Kode (cth: BLUD)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            name="name"
            required
            placeholder="Nama Sumber Dana"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            + Tambah Dana
          </button>
        </form>
      </section>

      {/* 2. Lokasi Rak & Suhu */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-base font-bold text-slate-900">Lokasi Rak &amp; Zona Penyimpanan</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <div key={loc.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-bold text-sky-700">{loc.code}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {STORAGE_ZONES[loc.zone as keyof typeof STORAGE_ZONES] ?? loc.zone}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{loc.name}</p>
              {loc.minTemp !== null && loc.maxTemp !== null && (
                <p className="mt-0.5 text-xs text-slate-500">
                  Suhu ideal: {loc.minTemp}°C – {loc.maxTemp}°C
                </p>
              )}
            </div>
          ))}
        </div>
        <form
          action={createStorageLocationAction}
          className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          <input
            name="code"
            required
            placeholder="Kode (cth: RAK-C1)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            name="name"
            required
            placeholder="Nama Rak / Lemari"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select
            name="zone"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {Object.entries(STORAGE_ZONES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            + Tambah Rak
          </button>
        </form>
      </section>

      {/* 3. Supplier / PBF */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-base font-bold text-slate-900">Supplier / PBF / Sumber Dropping</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((sup) => (
            <div key={sup.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-bold text-amber-700">{sup.code}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {SUPPLIER_TYPES[sup.type as keyof typeof SUPPLIER_TYPES] ?? sup.type}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{sup.name}</p>
              {sup.phone && <p className="mt-0.5 text-xs text-slate-500">{sup.phone}</p>}
            </div>
          ))}
        </div>
        <form
          action={createSupplierAction}
          className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          <input
            name="code"
            required
            placeholder="Kode (cth: PBF-MBS)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            name="name"
            required
            placeholder="Nama PBF / Instansi"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select
            name="type"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {Object.entries(SUPPLIER_TYPES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            + Tambah Supplier
          </button>
        </form>
      </section>
    </div>
  );
}
