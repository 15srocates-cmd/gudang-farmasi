export const USER_ROLES = {
  admin: "Admin Sistem",
  apoteker: "Kepala IFK / Apoteker PJ",
  petugas_gudang: "Petugas Gudang IFK",
  pimpinan: "Pimpinan Dinkes / Auditor",
} as const;

export const CATEGORY_TYPES = {
  obat: "Obat",
  bmhp: "BMHP",
  vaksin: "Vaksin / Biologis",
} as const;

export const STORAGE_ZONES = {
  gudang_utama: "Gudang Utama",
  cold_chain: "Cold Chain (2–8°C)",
  narkotika: "Narkotika / Psikotropika",
  karantina: "Karantina (Rusak / ED)",
} as const;

export const SUPPLIER_TYPES = {
  pbf: "PBF / Rekanan",
  kemenkes: "Dropping Kemenkes",
  dinkes_prov: "Dinkes Provinsi",
  hibah: "Hibah / Mitra",
} as const;

export const FACILITY_TYPES = {
  puskesmas: "Puskesmas",
  pustu: "Puskesmas Pembantu",
  rsud: "RSUD / Rumah Sakit",
  klinik: "Klinik / FKTP",
  program: "Program Kesehatan",
} as const;

export const BATCH_STATUSES = {
  active: "Aktif",
  quarantine: "Karantina",
  expired: "Kadaluarsa",
  empty: "Habis",
} as const;

export const MOVEMENT_TYPES = {
  IN: "Barang Masuk",
  OUT: "Distribusi / Keluar",
  ADJUSTMENT_IN: "Penyesuaian (+)",
  ADJUSTMENT_OUT: "Penyesuaian (-)",
  QUARANTINE: "Karantina",
  DISPOSAL: "Pemusnahan",
  RETURN: "Retur",
} as const;

export const ED_WARNING_DAYS = {
  CRITICAL: 90, // <= 3 bulan
  WARNING: 180, // <= 6 bulan
} as const;
