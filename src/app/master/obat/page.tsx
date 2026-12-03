import Link from "next/link";
import { ArrowLeft, Plus, Snowflake, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatNumber } from "@/lib/format";
import { createItemAction, toggleItemStatusAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function MasterObatPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  const [items, categories, units] = await Promise.all([
    prisma.item.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query } },
              { code: { contains: query } },
              { genericName: { contains: query } },
            ],
          }
        : undefined,
      include: {
        category: true,
        unit: true,
        batches: { where: { status: "active", qtyAvailable: { gt: 0 } } },
      },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.unit.findMany({ orderBy: { name: "asc" } }),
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
            Master Obat &amp; BMHP
          </h1>
          <p className="text-sm text-slate-500">
            Total {items.length} katalog item terdaftar di IFK.
          </p>
        </div>
      </div>

      {/* Form Tambah Item */}
      <details className="group rounded-2xl border border-slate-200 bg-white shadow-xs">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-bold text-emerald-700 sm:px-5">
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Tambah Obat / BMHP Baru
          </span>
          <span className="text-xs font-medium text-slate-400 group-open:hidden">
            Ketuk untuk buka form
          </span>
        </summary>
        <form
          action={createItemAction}
          className="grid grid-cols-1 gap-3.5 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kode Obat / KFA *
            </label>
            <input
              name="code"
              required
              placeholder="cth: OBT-005"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Obat / BMHP *
            </label>
            <input
              name="name"
              required
              placeholder="cth: Metformin 500 mg Tablet"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Generik
            </label>
            <input
              name="genericName"
              placeholder="cth: Metformin HCl"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kategori *
            </label>
            <select
              name="categoryId"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Satuan Terkecil *
            </label>
            <select
              name="unitId"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Batas Min Stok (Buffer)
            </label>
            <input
              type="number"
              name="minStock"
              min={0}
              defaultValue={500}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input type="checkbox" name="isColdChain" className="h-4 w-4 rounded" />
              Cold Chain (2–8°C)
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input type="checkbox" name="isNarcotic" className="h-4 w-4 rounded" />
              Narkotika
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input type="checkbox" name="isPsychotropic" className="h-4 w-4 rounded" />
              Psikotropika
            </label>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 sm:w-auto"
            >
              Simpan Item Baru
            </button>
          </div>
        </form>
      </details>

      {/* Search */}
      <form method="GET" className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Cari nama obat, generik, atau kode..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
        >
          Cari
        </button>
      </form>

      {/* Responsive List */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => {
          const totalQty = item.batches.reduce((s, b) => s + b.qtyAvailable, 0);
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.code} &bull; {item.category.name}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    item.isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <div>
                  <p className="text-slate-500">
                    Stok:{" "}
                    <span className="font-bold text-slate-900">
                      {formatNumber(totalQty)} {item.unit.name}
                    </span>
                  </p>
                  <p className="text-slate-400">
                    Min: {formatNumber(item.minStock)} {item.unit.name}
                  </p>
                </div>
                <form action={toggleItemStatusAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="isActive" value={String(item.isActive)} />
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama Obat / BMHP</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Stok Aktif</th>
              <th className="px-4 py-3 text-right">Min Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const totalQty = item.batches.reduce((s, b) => s + b.qtyAvailable, 0);
              return (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {item.code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {item.genericName && (
                        <span className="text-xs text-slate-500">{item.genericName}</span>
                      )}
                      {item.isColdChain && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                          <Snowflake className="h-3 w-3" /> Cold Chain
                        </span>
                      )}
                      {(item.isNarcotic || item.isPsychotropic) && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-800">
                          <ShieldAlert className="h-3 w-3" /> Khusus
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.category.name}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {formatNumber(totalQty)} {item.unit.name}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-500">
                    {formatNumber(item.minStock)} {item.unit.name}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={toggleItemStatusAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="isActive" value={String(item.isActive)} />
                      <button
                        type="submit"
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
