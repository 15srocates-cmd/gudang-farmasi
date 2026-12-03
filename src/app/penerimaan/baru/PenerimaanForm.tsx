"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { createGoodsReceiptAction } from "../actions";
import { formatCurrency } from "@/lib/format";

interface OptionItem {
  id: number;
  code: string;
  name: string;
  extra?: string;
}

interface ReceiptRow {
  itemId: number;
  storageLocationId: number;
  batchNumber: string;
  expiredDate: string;
  qty: number;
  unitPrice: number;
}

export function PenerimaanForm({
  items,
  suppliers,
  fundingSources,
  locations,
}: {
  items: OptionItem[];
  suppliers: OptionItem[];
  fundingSources: OptionItem[];
  locations: OptionItem[];
}) {
  const today = new Date().toISOString().slice(0, 10);
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [receiptDate, setReceiptDate] = useState(today);
  const [supplierId, setSupplierId] = useState<number>(suppliers[0]?.id ?? 0);
  const [fundingSourceId, setFundingSourceId] = useState<number>(
    fundingSources[0]?.id ?? 0
  );
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<ReceiptRow[]>([
    {
      itemId: items[0]?.id ?? 0,
      storageLocationId: locations[0]?.id ?? 0,
      batchNumber: "",
      expiredDate: nextYear,
      qty: 100,
      unitPrice: 0,
    },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        itemId: items[0]?.id ?? 0,
        storageLocationId: locations[0]?.id ?? 0,
        batchNumber: "",
        expiredDate: nextYear,
        qty: 100,
        unitPrice: 0,
      },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateRow = <K extends keyof ReceiptRow>(
    index: number,
    field: K,
    value: ReceiptRow[K]
  ) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const totalValue = rows.reduce((sum, r) => sum + r.qty * r.unitPrice, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createGoodsReceiptAction({
        receiptDate,
        supplierId,
        fundingSourceId,
        invoiceNumber,
        notes,
        items: rows,
      });
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Header Dokumen */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-sm font-bold text-slate-900">Informasi Dokumen Penerimaan</h2>
        <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tanggal Terima *
            </label>
            <input
              type="date"
              required
              value={receiptDate}
              onChange={(e) => setReceiptDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              No. Faktur / BAST *
            </label>
            <input
              type="text"
              required
              placeholder="cth: FKT-KF-2026-001"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Supplier / Sumber *
            </label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Sumber Anggaran *
            </label>
            <select
              value={fundingSourceId}
              onChange={(e) => setFundingSourceId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {fundingSources.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.code} — {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              placeholder="cth: Pengadaan Triwulan IV / Kondisi fisik baik"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Daftar Item Batch */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Daftar Obat / BMHP Masuk ({rows.length} baris)
          </h2>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Plus className="h-4 w-4" /> Tambah Baris
          </button>
        </div>

        {rows.map((row, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                Item #{idx + 1}
              </span>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="sm:col-span-2 lg:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Obat / BMHP *
                </label>
                <select
                  value={row.itemId}
                  onChange={(e) => updateRow(idx, "itemId", Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {items.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.code} — {it.name} ({it.extra})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  No. Batch *
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth: BTH2612"
                  value={row.batchNumber}
                  onChange={(e) => updateRow(idx, "batchNumber", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kadaluarsa (ED) *
                </label>
                <input
                  type="date"
                  required
                  value={row.expiredDate}
                  onChange={(e) => updateRow(idx, "expiredDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Jumlah (Qty) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={row.qty}
                  onChange={(e) => updateRow(idx, "qty", Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Harga Satuan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={row.unitPrice}
                  onChange={(e) => updateRow(idx, "unitPrice", Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Lokasi Rak Penyimpanan *
                </label>
                <select
                  value={row.storageLocationId}
                  onChange={(e) =>
                    updateRow(idx, "storageLocationId", Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.code} — {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end justify-end sm:col-span-2 lg:col-span-3">
                <p className="text-xs text-slate-500">
                  Subtotal:{" "}
                  <span className="text-sm font-bold text-slate-900">
                    {formatCurrency(row.qty * row.unitPrice)}
                  </span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Total & Submit */}
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-800">
            Total Nilai Penerimaan
          </p>
          <p className="text-xl font-bold text-emerald-950">
            {formatCurrency(totalValue)}
          </p>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
        >
          <CheckCircle2 className="h-4 w-4" />
          {isPending ? "Memposting ke Stok..." : "Simpan & Posting ke Stok"}
        </button>
      </div>
    </form>
  );
}
