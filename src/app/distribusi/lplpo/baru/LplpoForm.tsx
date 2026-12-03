"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { createLplpoAction } from "../../actions";
import { formatNumber } from "@/lib/format";

interface ItemOption {
  id: number;
  code: string;
  name: string;
  unitName: string;
  availableQty: number;
}

interface FacilityOption {
  id: number;
  code: string;
  name: string;
}

interface LplpoRow {
  itemId: number;
  stockInitial: number;
  qtyReceived: number;
  qtyUsed: number;
  qtyRequested: number;
  qtyApproved: number;
}

export function LplpoForm({
  items,
  facilities,
}: {
  items: ItemOption[];
  facilities: FacilityOption[];
}) {
  const now = new Date();
  const [healthFacilityId, setHealthFacilityId] = useState<number>(
    facilities[0]?.id ?? 0
  );
  const [periodMonth, setPeriodMonth] = useState<number>(now.getMonth() + 1);
  const [periodYear, setPeriodYear] = useState<number>(now.getFullYear());
  const [requestType, setRequestType] = useState<"rutin" | "cito">("rutin");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<LplpoRow[]>([
    {
      itemId: items[0]?.id ?? 0,
      stockInitial: 500,
      qtyReceived: 500,
      qtyUsed: 700,
      qtyRequested: 1000,
      qtyApproved: 1000,
    },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        itemId: items[0]?.id ?? 0,
        stockInitial: 0,
        qtyReceived: 0,
        qtyUsed: 0,
        qtyRequested: 500,
        qtyApproved: 500,
      },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateRow = <K extends keyof LplpoRow>(
    index: number,
    field: K,
    value: LplpoRow[K]
  ) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const next = { ...row, [field]: value };
        if (field === "qtyRequested") {
          next.qtyApproved = value as number;
        }
        return next;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createLplpoAction({
        healthFacilityId,
        periodMonth,
        periodYear,
        requestType,
        notes,
        items: rows,
      });
      if (res?.error) setError(res.error);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-sm font-bold text-slate-900">Header LPLPO Puskesmas</h2>
        <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Puskesmas / Unit Pemohon *
            </label>
            <select
              value={healthFacilityId}
              onChange={(e) => setHealthFacilityId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.code} — {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Bulan *
              </label>
              <select
                value={periodMonth}
                onChange={(e) => setPeriodMonth(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Bulan {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tahun *
              </label>
              <input
                type="number"
                value={periodYear}
                onChange={(e) => setPeriodYear(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Jenis Permintaan
            </label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as "rutin" | "cito")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              <option value="rutin">Rutin Bulanan</option>
              <option value="cito">Cito / Insidental</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Catatan LPLPO
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="cth: Rekap LPLPO diterima dari PIC Farmasi Puskesmas"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Item LPLPO */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Rincian Pemakaian &amp; Permintaan ({rows.length} item)
          </h2>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Plus className="h-4 w-4" /> Tambah Obat
          </button>
        </div>

        {rows.map((row, idx) => {
          const selected = items.find((i) => i.id === row.itemId);
          const stockEnding = Math.max(
            0,
            row.stockInitial + row.qtyReceived - row.qtyUsed
          );
          const exceedsStock = selected && row.qtyApproved > selected.availableQty;

          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  Obat #{idx + 1}
                </span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Hapus
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="col-span-2 sm:col-span-3 lg:col-span-6">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Pilih Obat / BMHP *
                  </label>
                  <select
                    value={row.itemId}
                    onChange={(e) => updateRow(idx, "itemId", Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.code} — {it.name} (Stok IFK: {formatNumber(it.availableQty)}{" "}
                        {it.unitName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Stok Awal PKM
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.stockInitial}
                    onChange={(e) =>
                      updateRow(idx, "stockInitial", Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Penerimaan
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.qtyReceived}
                    onChange={(e) =>
                      updateRow(idx, "qtyReceived", Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Pemakaian
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.qtyUsed}
                    onChange={(e) => updateRow(idx, "qtyUsed", Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    Stok Akhir (Auto)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={formatNumber(stockEnding)}
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Diminta PKM
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.qtyRequested}
                    onChange={(e) =>
                      updateRow(idx, "qtyRequested", Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-emerald-800">
                    Disetujui IFK *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={row.qtyApproved}
                    onChange={(e) =>
                      updateRow(idx, "qtyApproved", Number(e.target.value))
                    }
                    className={`w-full rounded-xl border px-3 py-2 text-sm font-bold ${
                      exceedsStock
                        ? "border-rose-400 bg-rose-50 text-rose-800"
                        : "border-emerald-300 bg-emerald-50/50 text-emerald-900"
                    }`}
                  />
                </div>
              </div>

              {exceedsStock && selected && (
                <p className="mt-2 text-xs font-medium text-rose-700">
                  Perhatian: Jumlah disetujui melebihi stok IFK saat ini (
                  {formatNumber(selected.availableQty)} {selected.unitName}).
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
        >
          <CheckCircle2 className="h-4 w-4" />
          {isPending ? "Menyimpan LPLPO..." : "Simpan & Setujui LPLPO"}
        </button>
      </div>
    </form>
  );
}
