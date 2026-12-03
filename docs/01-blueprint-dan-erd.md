# Blueprint & Desain Database — Sistem Gudang Farmasi IFK / Dinkes

Dokumen ini menjadi acuan arsitektur, alur bisnis, desain UI mobile-first, dan skema database (ERD) untuk **Sistem Manajemen Gudang Farmasi Instalasi Farmasi Kabupaten/Kota (IFK) & Puskesmas**.

---

## 1. Keputusan Arsitektur & Tech Stack

| Aspek | Pilihan | Alasan |
| :--- | :--- | :--- |
| **Framework Fullstack** | **Next.js 15 (App Router) + TypeScript** | Siap langsung dijalankan di lingkungan Node.js, mendukung Server Actions & API dalam satu proyek. |
| **ORM & Database** | **Prisma + SQLite (Dev) / MySQL & PostgreSQL (Prod)** | Nol konfigurasi untuk development lokal; tinggal ganti `DATABASE_URL` & `provider` saat deploy ke MySQL/PostgreSQL Dinkes. |
| **Frontend / UI** | **React 19 + Tailwind CSS + Lucide Icons** | **Mobile-First Responsive**: nyaman dipakai petugas gudang lewat HP saat cek rak/picking barang, sekaligus optimal di laptop untuk rekap LPLPO & cetak SBBK. |
| **Mode Input Awal** | **Terpusat di IFK** | Seluruh input (termasuk rekap LPLPO Puskesmas) dilakukan petugas IFK. Struktur tabel tetap siap jika suatu saat Puskesmas diberi akses login sendiri. |

### Strategi Desain UI (HP & Laptop)
- **Di Handphone (Mobile-First)**:
  - Navigasi menggunakan **Bottom Navigation Bar** (Beranda, Stok, Masuk, Keluar/SBBK, Menu).
  - Daftar data tampil dalam bentuk **Card View** (bukan tabel lebar yang harus di-scroll horizontal).
  - Tombol aksi besar (*touch-friendly*), pencarian cepat obat/batch di bagian atas, dan siap ditambah fitur *scan barcode/QR* di fase lanjutan.
- **Di Laptop (Desktop)**:
  - Navigasi otomatis beralih ke **Sidebar Kiri**.
  - Daftar data tampil dalam **Tabel Lengkap** dengan filter multi-kolom, input LPLPO massal, dan tombol cetak dokumen (SBBK, Kartu Stok, Berita Acara).

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ goods_receipts : creates
    users ||--o{ lplpo_reports : creates
    users ||--o{ distributions : creates
    users ||--o{ stock_movements : records

    categories ||--o{ items : categorizes
    units ||--o{ items : measures
    items ||--o{ item_batches : has
    funding_sources ||--o{ item_batches : funds
    storage_locations ||--o{ item_batches : stores

    suppliers ||--o{ goods_receipts : supplies
    funding_sources ||--o{ goods_receipts : funds
    goods_receipts ||--o{ goods_receipt_items : contains
    items ||--o{ goods_receipt_items : received_as
    item_batches ||--o{ goods_receipt_items : populates

    health_facilities ||--o{ lplpo_reports : submits
    lplpo_reports ||--o{ lplpo_items : details
    items ||--o{ lplpo_items : requested_in

    health_facilities ||--o{ distributions : receives
    lplpo_reports ||--o{ distributions : fulfilled_by
    distributions ||--o{ distribution_items : contains
    item_batches ||--o{ distribution_items : picked_from

    item_batches ||--o{ stock_movements : audited_by

    stock_opnames ||--o{ stock_opname_items : checks
    item_batches ||--o{ stock_opname_items : audited_in

    disposals ||--o{ disposal_items : disposes
    item_batches ||--o{ disposal_items : removed_from
```

---

## 3. Spesifikasi Skema Tabel

### A. Autentikasi & Akses
1. **`users`**
   - `id`, `name`, `nip` (nullable), `email` (unique), `password`
   - `role` (`admin`, `apoteker`, `petugas_gudang`, `pimpinan`)
   - `is_active` (boolean, default `true`), `timestamps`

### B. Master Data
2. **`categories`**
   - `id`, `code` (unique), `name`, `type` (`obat`, `bmhp`, `vaksin`), `timestamps`
3. **`units`**
   - `id`, `code` (unique), `name` (mis. Tablet, Botol, Vial, Box, Pcs), `timestamps`
4. **`funding_sources`** (Sumber Anggaran)
   - `id`, `code` (unique), `name` (APBD, DAK, APBN/Program, Hibah, BLUD), `description`, `timestamps`
5. **`storage_locations`** (Rak / Zona Penyimpanan)
   - `id`, `code` (unique), `name`, `zone` (`gudang_utama`, `cold_chain`, `narkotika`, `karantina`), `min_temp` (decimal, nullable), `max_temp` (decimal, nullable), `timestamps`
6. **`suppliers`** (Rekanan / Sumber Barang Masuk)
   - `id`, `code` (unique), `name`, `type` (`pbf`, `kemenkes`, `dinkes_prov`, `hibah`), `phone`, `address`, `timestamps`
7. **`health_facilities`** (Puskesmas / Unit Penerima)
   - `id`, `code` (unique), `name`, `type` (`puskesmas`, `pustu`, `rsud`, `klinik`, `program`), `district` (kecamatan), `address`, `pic_name`, `phone`, `is_active`, `timestamps`
8. **`items`** (Master Obat & BMHP)
   - `id`, `code` (unique, kode obat/KFA), `name`, `generic_name` (nullable)
   - `category_id` (FK), `unit_id` (FK)
   - `is_narcotic` (boolean), `is_psychotropic` (boolean), `is_cold_chain` (boolean)
   - `min_stock` (integer, batas stok aman/buffer), `description`, `is_active`, `timestamps`

### C. Inventori & Buku Besar Stok (Inti Sistem)
9. **`item_batches`** *(Stok aktif per Batch, ED, Sumber Dana, & Lokasi)*
   - `id`, `item_id` (FK), `batch_number` (string), `expired_date` (date)
   - `funding_source_id` (FK), `storage_location_id` (FK)
   - `unit_price` (decimal 15,2)
   - `qty_available` (integer, default `0`)
   - `status` (`active`, `quarantine`, `expired`, `empty`)
   - `timestamps`
   - **Unique Index**: `(item_id, batch_number, expired_date, funding_source_id, storage_location_id)`
   - **Index FEFO**: `(item_id, status, expired_date)`

10. **`stock_movements`** *(Kartu Stok Immutable — tidak boleh di-update/delete)*
    - `id`, `item_id` (FK), `item_batch_id` (FK)
    - `movement_type` (`IN`, `OUT`, `ADJUSTMENT_IN`, `ADJUSTMENT_OUT`, `QUARANTINE`, `DISPOSAL`, `RETURN`)
    - `reference_type` (polymorphic: `goods_receipt`, `distribution`, `stock_opname`, `disposal`)
    - `reference_id` (unsignedBigInteger), `reference_number` (string, mis. no SBBK/faktur)
    - `qty_change` (integer: positif untuk masuk, negatif untuk keluar)
    - `balance_before` (integer), `balance_after` (integer)
    - `unit_price` (decimal 15,2), `notes` (nullable)
    - `created_by` (FK `users`), `moved_at` (timestamp)

### D. Transaksi Penerimaan (Inbound)
11. **`goods_receipts`**
    - `id`, `receipt_number` (unique), `receipt_date` (date)
    - `supplier_id` (FK), `funding_source_id` (FK)
    - `invoice_number` (string, no faktur/BAST)
    - `status` (`draft`, `posted`, `cancelled`)
    - `notes`, `created_by` (FK `users`), `posted_at` (timestamp, nullable), `timestamps`
12. **`goods_receipt_items`**
    - `id`, `goods_receipt_id` (FK), `item_id` (FK), `storage_location_id` (FK)
    - `batch_number`, `expired_date` (date)
    - `qty` (integer), `unit_price` (decimal 15,2), `subtotal` (decimal 15,2)
    - `item_batch_id` (FK nullable, terisi saat `posted`), `timestamps`

### E. Transaksi LPLPO & Distribusi SBBK (Outbound)
13. **`lplpo_reports`**
    - `id`, `lplpo_number` (unique), `health_facility_id` (FK)
    - `period_month` (tinyint 1–12), `period_year` (smallint)
    - `request_type` (`rutin`, `cito`)
    - `status` (`draft`, `submitted`, `approved`, `distributed`, `completed`)
    - `notes`, `created_by` (FK `users`), `approved_by` (FK `users`, nullable), `approved_at` (timestamp, nullable), `timestamps`
14. **`lplpo_items`**
    - `id`, `lplpo_report_id` (FK), `item_id` (FK)
    - `stock_initial` (integer), `qty_received` (integer), `qty_used` (integer), `stock_ending` (integer)
    - `qty_requested` (integer), `qty_approved` (integer, default `0`)
    - `notes`, `timestamps`
15. **`distributions`** *(SBBK — Surat Bukti Barang Keluar)*
    - `id`, `sbbk_number` (unique), `distribution_date` (date)
    - `health_facility_id` (FK), `lplpo_report_id` (FK nullable)
    - `status` (`draft`, `packed`, `dispatched`, `received`, `cancelled`)
    - `recipient_name` (nullable), `received_at` (timestamp, nullable)
    - `notes`, `created_by` (FK `users`), `approved_by` (FK `users`, nullable), `timestamps`
16. **`distribution_items`**
    - `id`, `distribution_id` (FK), `item_id` (FK), `item_batch_id` (FK)
    - `qty` (integer), `unit_price` (decimal 15,2), `subtotal` (decimal 15,2), `timestamps`

### F. Pengendalian Stok (Stock Opname & Pemusnahan)
17. **`stock_opnames`**
    - `id`, `opname_number` (unique), `opname_date` (date)
    - `status` (`draft`, `submitted`, `approved`)
    - `notes`, `created_by` (FK `users`), `approved_by` (FK `users`, nullable), `approved_at` (timestamp, nullable), `timestamps`
18. **`stock_opname_items`**
    - `id`, `stock_opname_id` (FK), `item_batch_id` (FK)
    - `system_qty` (integer), `physical_qty` (integer), `difference_qty` (integer)
    - `reason` (nullable), `timestamps`
19. **`disposals`** *(Berita Acara Pemusnahan)*
    - `id`, `disposal_number` (unique), `disposal_date` (date)
    - `reason` (`expired`, `damaged`, `recalled`)
    - `status` (`draft`, `approved`)
    - `witness_notes` (saksi pemusnahan), `created_by` (FK `users`), `approved_by` (FK `users`, nullable), `approved_at` (timestamp, nullable), `timestamps`
20. **`disposal_items`**
    - `id`, `disposal_id` (FK), `item_batch_id` (FK)
    - `qty` (integer), `unit_price` (decimal 15,2), `notes`, `timestamps`

---

## 4. Aturan Integritas Transaksi (Service Layer)

Agar stok **tidak pernah selisih** meski diakses bersamaan oleh beberapa petugas dari HP dan laptop:
1. **Database Transaction + Row Locking (`lockForUpdate()`)**: Setiap posting Penerimaan, SBBK, Stock Opname, dan Pemusnahan dijalankan di dalam `DB::transaction()` dengan mengunci baris `item_batches` terkait.
2. **Satu Pintu Mutasi Stok (`StockService`)**: Tidak ada controller/komponen yang boleh mengubah `item_batches.qty_available` secara langsung. Semua wajib melalui `StockService::recordMovement(...)` yang secara atomik:
   - Memvalidasi stok cukup (tidak boleh minus) dan status batch `active`.
   - Mengubah `qty_available` (dan ubah status ke `empty` jika jadi `0`).
   - Menulis baris baru di `stock_movements` dengan `balance_before` dan `balance_after`.
3. **Auto-FEFO Allocator (`FefoAllocatorService`)**: Saat membuat SBBK dari LPLPO yang disetujui, sistem otomatis memilih batch `active` dengan `expired_date` paling dekat (`ORDER BY expired_date ASC`) dan belum melewati batas hari aman.
