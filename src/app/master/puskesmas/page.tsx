import Link from "next/link";
import { ArrowLeft, Plus, Phone, MapPin, UserCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FACILITY_TYPES } from "@/lib/constants";
import { createFacilityAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function MasterPuskesmasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q = "", type = "all" } = await searchParams;
  const query = q.trim();

  const facilities = await prisma.healthFacility.findMany({
    where: {
      ...(type !== "all" ? { type } : {}),
      ...(query
        ? {
            OR: [
              { name: { contains: query } },
              { district: { contains: query } },
              { code: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: [{ type: "desc" }, { name: "asc" }],
  });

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
            Puskesmas, RS &amp; Unit Penerima
          </h1>
          <p className="text-sm text-slate-500">
            {facilities.length} fasyankes Kabupaten Sukabumi terdaftar untuk LPLPO &amp; SBBK.
          </p>
        </div>
      </div>

      {/* Form Tambah Puskesmas */}
      <details className="group rounded-2xl border border-slate-200 bg-white shadow-xs">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-bold text-emerald-700 sm:px-5">
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Tambah Puskesmas / Unit Baru
          </span>
          <span className="text-xs font-medium text-slate-400 group-open:hidden">
            Ketuk untuk buka form
          </span>
        </summary>
        <form
          action={createFacilityAction}
          className="grid grid-cols-1 gap-3.5 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kode Unit *
            </label>
            <input
              name="code"
              required
              placeholder="cth: PKM-005"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Puskesmas / Unit *
            </label>
            <input
              name="name"
              required
              placeholder="cth: Puskesmas Mekar Jaya"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Jenis Unit *
            </label>
            <select
              name="type"
              defaultValue="puskesmas"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {Object.entries(FACILITY_TYPES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kecamatan
            </label>
            <input
              name="district"
              placeholder="cth: Kec. Mekar Jaya"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              PIC Farmasi
            </label>
            <input
              name="picName"
              placeholder="cth: apt. Andi Pratama"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              No. Telepon / WA
            </label>
            <input
              name="phone"
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Alamat
            </label>
            <input
              name="address"
              placeholder="Alamat lengkap fasyankes"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 sm:w-auto"
            >
              Simpan Puskesmas
            </button>
          </div>
        </form>
      </details>

      {/* Pencarian & Filter Jenis Fasyankes */}
      <div className="space-y-2.5">
        <form method="GET" className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Cari nama Puskesmas, Rumah Sakit, Kecamatan, atau kode..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
          {type !== "all" && <input type="hidden" name="type" value={type} />}
          <button
            type="submit"
            className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "Semua Unit" },
            { key: "puskesmas", label: "Puskesmas" },
            { key: "rsud", label: "Rumah Sakit / RSUD" },
          ].map((f) => {
            const active = type === f.key;
            const href =
              f.key === "all"
                ? query
                  ? `/master/puskesmas?q=${encodeURIComponent(query)}`
                  : "/master/puskesmas"
                : `/master/puskesmas?type=${f.key}${query ? `&q=${encodeURIComponent(query)}` : ""}`;
            return (
              <Link
                key={f.key}
                href={href}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Cards Grid (Optimal on Mobile & Desktop) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {facilities.map((fac) => (
          <div
            key={fac.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-semibold text-emerald-700">
                  {fac.code}
                </p>
                <h2 className="text-base font-bold text-slate-900">{fac.name}</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {FACILITY_TYPES[fac.type as keyof typeof FACILITY_TYPES] ?? fac.type}
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-slate-600">
              {fac.district && (
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {fac.district}
                </p>
              )}
              {fac.picName && (
                <p className="flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  PIC: {fac.picName}
                </p>
              )}
              {fac.phone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {fac.phone}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
