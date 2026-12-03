import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai seeding data awal Gudang Farmasi IFK...");

  const defaultPass = await bcrypt.hash("ifk123456", 10);

  // 1. Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@ifk.dinkes.go.id" },
    update: {},
    create: {
      name: "Admin IFK",
      nip: "198501012010011001",
      email: "admin@ifk.dinkes.go.id",
      passwordHash: defaultPass,
      role: "admin",
    },
  });

  await prisma.user.upsert({
    where: { email: "apoteker@ifk.dinkes.go.id" },
    update: {},
    create: {
      name: "apt. Sari Dewi, S.Farm",
      nip: "198805122014022003",
      email: "apoteker@ifk.dinkes.go.id",
      passwordHash: defaultPass,
      role: "apoteker",
    },
  });

  await prisma.user.upsert({
    where: { email: "gudang@ifk.dinkes.go.id" },
    update: {},
    create: {
      name: "Budi Santoso, A.Md.Farm",
      nip: "199203202019031004",
      email: "gudang@ifk.dinkes.go.id",
      passwordHash: defaultPass,
      role: "petugas_gudang",
    },
  });

  // 2. Categories
  const catObat = await prisma.category.upsert({
    where: { code: "OBT-GEN" },
    update: {},
    create: { code: "OBT-GEN", name: "Obat Generik / Esensial", type: "obat" },
  });
  const catBmhp = await prisma.category.upsert({
    where: { code: "BMHP" },
    update: {},
    create: { code: "BMHP", name: "Bahan Medis Habis Pakai", type: "bmhp" },
  });
  const catVaksin = await prisma.category.upsert({
    where: { code: "VKS" },
    update: {},
    create: { code: "VKS", name: "Vaksin & Produk Biologis", type: "vaksin" },
  });

  // 3. Units
  const unitTab = await prisma.unit.upsert({
    where: { code: "TAB" },
    update: {},
    create: { code: "TAB", name: "Tablet" },
  });
  const unitBtl = await prisma.unit.upsert({
    where: { code: "BTL" },
    update: {},
    create: { code: "BTL", name: "Botol" },
  });
  const unitVial = await prisma.unit.upsert({
    where: { code: "VIAL" },
    update: {},
    create: { code: "VIAL", name: "Vial" },
  });
  const unitPcs = await prisma.unit.upsert({
    where: { code: "PCS" },
    update: {},
    create: { code: "PCS", name: "Pcs" },
  });
  await prisma.unit.upsert({
    where: { code: "BOX" },
    update: {},
    create: { code: "BOX", name: "Box" },
  });

  // 4. Funding Sources
  const srcApbd = await prisma.fundingSource.upsert({
    where: { code: "APBD" },
    update: {},
    create: {
      code: "APBD",
      name: "APBD Kabupaten/Kota",
      description: "Pengadaan rutin dari Anggaran Pendapatan dan Belanja Daerah",
    },
  });
  const srcDak = await prisma.fundingSource.upsert({
    where: { code: "DAK" },
    update: {},
    create: {
      code: "DAK",
      name: "DAK Bidang Kesehatan",
      description: "Dana Alokasi Khusus Pelayanan Kefarmasian",
    },
  });
  const srcProgram = await prisma.fundingSource.upsert({
    where: { code: "APBN-PRG" },
    update: {},
    create: {
      code: "APBN-PRG",
      name: "Dropping Program Kemenkes",
      description: "Obat program nasional (TB, HIV, Malaria, Vaksin Imunisasi)",
    },
  });
  await prisma.fundingSource.upsert({
    where: { code: "HIBAH" },
    update: {},
    create: {
      code: "HIBAH",
      name: "Hibah / Bantuan",
      description: "Bantuan pemerintah pusat, provinsi, atau lembaga mitra",
    },
  });

  // 5. Storage Locations
  const locRakA = await prisma.storageLocation.upsert({
    where: { code: "RAK-A1" },
    update: {},
    create: {
      code: "RAK-A1",
      name: "Rak A1 — Obat Oral",
      zone: "gudang_utama",
      minTemp: 15,
      maxTemp: 25,
    },
  });
  const locRakB = await prisma.storageLocation.upsert({
    where: { code: "RAK-B1" },
    update: {},
    create: {
      code: "RAK-B1",
      name: "Rak B1 — BMHP & Cairan",
      zone: "gudang_utama",
      minTemp: 15,
      maxTemp: 30,
    },
  });
  const locCold = await prisma.storageLocation.upsert({
    where: { code: "CC-01" },
    update: {},
    create: {
      code: "CC-01",
      name: "Vaccine Refrigerator 01",
      zone: "cold_chain",
      minTemp: 2,
      maxTemp: 8,
    },
  });
  await prisma.storageLocation.upsert({
    where: { code: "NRK-01" },
    update: {},
    create: {
      code: "NRK-01",
      name: "Lemari Narkotika & Psikotropika",
      zone: "narkotika",
      minTemp: 15,
      maxTemp: 25,
    },
  });
  await prisma.storageLocation.upsert({
    where: { code: "KAR-01" },
    update: {},
    create: {
      code: "KAR-01",
      name: "Area Karantina (Rusak / ED)",
      zone: "karantina",
    },
  });

  // 6. Suppliers
  await prisma.supplier.upsert({
    where: { code: "PBF-KF" },
    update: {},
    create: {
      code: "PBF-KF",
      name: "PT Kimia Farma Trading & Distribution",
      type: "pbf",
      phone: "021-5550101",
      address: "Jl. Veteran No. 12",
    },
  });
  await prisma.supplier.upsert({
    where: { code: "PBF-IGM" },
    update: {},
    create: {
      code: "PBF-IGM",
      name: "PT Indofarma Global Medika",
      type: "pbf",
      phone: "021-5550202",
      address: "Jl. Raya Bekasi Km 22",
    },
  });
  await prisma.supplier.upsert({
    where: { code: "KMK-PRG" },
    update: {},
    create: {
      code: "KMK-PRG",
      name: "Instalasi Farmasi Provinsi / Kemenkes RI",
      type: "kemenkes",
      phone: "021-5201590",
      address: "Gudang Farmasi Pusat",
    },
  });

  // 7. Health Facilities — 58 UPTD Puskesmas Kabupaten Sukabumi (Dinkes Kab. Sukabumi)
  // Hapus 4 data dummy lama jika belum dipakai di transaksi
  const oldDummyCodes = ["PKM-001", "PKM-002", "PKM-003", "PKM-004"];
  for (const code of oldDummyCodes) {
    const oldFac = await prisma.healthFacility.findUnique({
      where: { code },
      include: { lplpoReports: true, distributions: true },
    });
    if (
      oldFac &&
      oldFac.lplpoReports.length === 0 &&
      oldFac.distributions.length === 0
    ) {
      await prisma.healthFacility.delete({ where: { id: oldFac.id } });
    }
  }

  const sukabumiPuskesmas: Array<[string, string]> = [
    ["Puskesmas Ciemas", "Kec. Ciemas"],
    ["Puskesmas Tamanjaya", "Kec. Ciemas"],
    ["Puskesmas Ciracap", "Kec. Ciracap"],
    ["Puskesmas Waluran", "Kec. Waluran"],
    ["Puskesmas Surade", "Kec. Surade"],
    ["Puskesmas Buniwangi", "Kec. Surade"],
    ["Puskesmas Cibitung", "Kec. Cibitung"],
    ["Puskesmas Jampangkulon", "Kec. Jampangkulon"],
    ["Puskesmas Cimanggu", "Kec. Cimanggu"],
    ["Puskesmas Kalibunder", "Kec. Kalibunder"],
    ["Puskesmas Tegalbuleud", "Kec. Tegalbuleud"],
    ["Puskesmas Bangbayang", "Kec. Tegalbuleud"],
    ["Puskesmas Cidolog", "Kec. Cidolog"],
    ["Puskesmas Sagaranten", "Kec. Sagaranten"],
    ["Puskesmas Cidadap", "Kec. Cidadap"],
    ["Puskesmas Curugkembar", "Kec. Curugkembar"],
    ["Puskesmas Pabuaran", "Kec. Pabuaran"],
    ["Puskesmas Lengkong", "Kec. Lengkong"],
    ["Puskesmas Palabuhanratu", "Kec. Palabuhanratu"],
    ["Puskesmas Citarik", "Kec. Palabuhanratu"],
    ["Puskesmas Simpenan", "Kec. Simpenan"],
    ["Puskesmas Warungkiara", "Kec. Warungkiara"],
    ["Puskesmas Bantargadung", "Kec. Bantargadung"],
    ["Puskesmas Jampangtengah", "Kec. Jampangtengah"],
    ["Puskesmas Purabaya", "Kec. Purabaya"],
    ["Puskesmas Cikembar", "Kec. Cikembar"],
    ["Puskesmas Nyalindung", "Kec. Nyalindung"],
    ["Puskesmas Cijangkar", "Kec. Nyalindung"],
    ["Puskesmas Gegerbitung", "Kec. Gegerbitung"],
    ["Puskesmas Sukaraja", "Kec. Sukaraja"],
    ["Puskesmas Limbangan", "Kec. Sukaraja"],
    ["Puskesmas Kebonpedes", "Kec. Kebonpedes"],
    ["Puskesmas Cireunghas", "Kec. Cireunghas"],
    ["Puskesmas Sukalarang", "Kec. Sukalarang"],
    ["Puskesmas Karawang", "Kec. Sukabumi"],
    ["Puskesmas Kadudampit", "Kec. Kadudampit"],
    ["Puskesmas Cisaat", "Kec. Cisaat"],
    ["Puskesmas Selajambe", "Kec. Cisaat"],
    ["Puskesmas Gunungguruh", "Kec. Gunungguruh"],
    ["Puskesmas Cibolangkidul", "Kec. Gunungguruh"],
    ["Puskesmas Cibadak", "Kec. Cibadak"],
    ["Puskesmas Sekarwangi", "Kec. Cibadak"],
    ["Puskesmas Cicantayan", "Kec. Cicantayan"],
    ["Puskesmas Caringin", "Kec. Caringin"],
    ["Puskesmas Nagrak", "Kec. Nagrak"],
    ["Puskesmas Girijaya", "Kec. Nagrak"],
    ["Puskesmas Ciambar", "Kec. Ciambar"],
    ["Puskesmas Cicurug", "Kec. Cicurug"],
    ["Puskesmas Cipari", "Kec. Cicurug"],
    ["Puskesmas Cidahu", "Kec. Cidahu"],
    ["Puskesmas Parakansalak", "Kec. Parakansalak"],
    ["Puskesmas Parungkuda", "Kec. Parungkuda"],
    ["Puskesmas Bojonggenteng", "Kec. Bojonggenteng"],
    ["Puskesmas Kalapanunggal", "Kec. Kalapanunggal"],
    ["Puskesmas Kabandungan", "Kec. Kabandungan"],
    ["Puskesmas Cikidang", "Kec. Cikidang"],
    ["Puskesmas Cisolok", "Kec. Cisolok"],
    ["Puskesmas Cikakak", "Kec. Cikakak"],
  ];

  for (let i = 0; i < sukabumiPuskesmas.length; i++) {
    const [name, district] = sukabumiPuskesmas[i];
    const code = `PKM-3202-${String(i + 1).padStart(2, "0")}`;
    await prisma.healthFacility.upsert({
      where: { code },
      update: { name, district },
      create: {
        code,
        name,
        type: "puskesmas",
        district,
        address: `${district}, Kabupaten Sukabumi`,
      },
    });
  }

  // 7b. Rumah Sakit (RSUD & RS Swasta) di Kabupaten Sukabumi
  const sukabumiHospitals: Array<{
    code: string;
    name: string;
    district: string;
    address: string;
  }> = [
    {
      code: "RS-3202-01",
      name: "RSUD Sekarwangi",
      district: "Kec. Cibadak",
      address: "Jl. Raya Siliwangi No. 49, Cibadak, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-02",
      name: "RSUD Palabuhanratu",
      district: "Kec. Palabuhanratu",
      address: "Jl. Jend. Ahmad Yani No. 2, Palabuhanratu, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-03",
      name: "RSUD Jampang Kulon",
      district: "Kec. Jampangkulon",
      address: "Jl. Cibarusah No. 1, Desa Tanjung, Jampangkulon, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-04",
      name: "RSUD Sagaranten",
      district: "Kec. Sagaranten",
      address: "Jl. Tangkil - Agrabinta, Desa Sagaranten, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-05",
      name: "RS Umum Betha Medika",
      district: "Kec. Cisaat",
      address: "Jl. Raya Cisaat No. 595, Desa Cibatu, Cisaat, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-06",
      name: "RS Umum Bhakti Medicare",
      district: "Kec. Cicurug",
      address: "Jl. Raya Siliwangi No. 186B, Cicurug, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-07",
      name: "RS Umum Hermina Sukabumi",
      district: "Kec. Sukaraja",
      address: "Jl. Raya Sukaraja, Desa Sukaraja, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-08",
      name: "RS Primaya Sukabumi",
      district: "Kec. Sukaraja",
      address: "Jl. R.A. Kosasih No. 45, Desa Sukaraja, Kabupaten Sukabumi",
    },
    {
      code: "RS-3202-09",
      name: "RS DKH Cibadak",
      district: "Kec. Cibadak",
      address: "Jl. Siliwangi No. 139, Cibadak, Kabupaten Sukabumi",
    },
  ];

  for (const rs of sukabumiHospitals) {
    await prisma.healthFacility.upsert({
      where: { code: rs.code },
      update: { name: rs.name, district: rs.district, address: rs.address },
      create: {
        ...rs,
        type: "rsud",
      },
    });
  }

  // 8. Sample Items
  const pct = await prisma.item.upsert({
    where: { code: "OBT-001" },
    update: {},
    create: {
      code: "OBT-001",
      name: "Paracetamol 500 mg Tablet",
      genericName: "Paracetamol",
      categoryId: catObat.id,
      unitId: unitTab.id,
      minStock: 10000,
    },
  });
  const amox = await prisma.item.upsert({
    where: { code: "OBT-002" },
    update: {},
    create: {
      code: "OBT-002",
      name: "Amoxicillin 500 mg Kaplet",
      genericName: "Amoxicillin Trihydrate",
      categoryId: catObat.id,
      unitId: unitTab.id,
      minStock: 5000,
    },
  });
  const amlo = await prisma.item.upsert({
    where: { code: "OBT-003" },
    update: {},
    create: {
      code: "OBT-003",
      name: "Amlodipine 5 mg Tablet",
      genericName: "Amlodipine Besylate",
      categoryId: catObat.id,
      unitId: unitTab.id,
      minStock: 8000,
    },
  });
  const spuit = await prisma.item.upsert({
    where: { code: "BMHP-001" },
    update: {},
    create: {
      code: "BMHP-001",
      name: "Spuit Disposibel 3 ml",
      genericName: "Syringe 3 ml",
      categoryId: catBmhp.id,
      unitId: unitPcs.id,
      minStock: 3000,
    },
  });
  const vaksinPolio = await prisma.item.upsert({
    where: { code: "VKS-001" },
    update: {},
    create: {
      code: "VKS-001",
      name: "Vaksin IPV (Inactivated Polio Vaccine)",
      genericName: "Polio Vaccine",
      categoryId: catVaksin.id,
      unitId: unitVial.id,
      isColdChain: true,
      minStock: 200,
    },
  });
  const sirupPct = await prisma.item.upsert({
    where: { code: "OBT-004" },
    update: {},
    create: {
      code: "OBT-004",
      name: "Paracetamol Sirup 120 mg/5 ml (60 ml)",
      genericName: "Paracetamol",
      categoryId: catObat.id,
      unitId: unitBtl.id,
      minStock: 1000,
    },
  });

  // 9. Sample Batches (with varied ED dates for testing FEFO & ED alerts!)
  const now = new Date();
  const addMonths = (m: number) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() + m);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const sampleBatches = [
    {
      itemId: pct.id,
      batchNumber: "PCT2601A",
      expiredDate: addMonths(4), // Mendekati ED (< 6 bulan)
      fundingSourceId: srcApbd.id,
      storageLocationId: locRakA.id,
      unitPrice: 185,
      qtyAvailable: 12000,
    },
    {
      itemId: pct.id,
      batchNumber: "PCT2608B",
      expiredDate: addMonths(18),
      fundingSourceId: srcDak.id,
      storageLocationId: locRakA.id,
      unitPrice: 190,
      qtyAvailable: 25000,
    },
    {
      itemId: amox.id,
      batchNumber: "AMX2603C",
      expiredDate: addMonths(2), // Kritis ED (< 3 bulan)
      fundingSourceId: srcApbd.id,
      storageLocationId: locRakA.id,
      unitPrice: 420,
      qtyAvailable: 3500, // Di bawah minStock 5000!
    },
    {
      itemId: amlo.id,
      batchNumber: "AML2610D",
      expiredDate: addMonths(14),
      fundingSourceId: srcDak.id,
      storageLocationId: locRakA.id,
      unitPrice: 260,
      qtyAvailable: 15000,
    },
    {
      itemId: spuit.id,
      batchNumber: "SPT2611E",
      expiredDate: addMonths(24),
      fundingSourceId: srcApbd.id,
      storageLocationId: locRakB.id,
      unitPrice: 950,
      qtyAvailable: 6000,
    },
    {
      itemId: vaksinPolio.id,
      batchNumber: "IPV2605F",
      expiredDate: addMonths(5),
      fundingSourceId: srcProgram.id,
      storageLocationId: locCold.id,
      unitPrice: 45000,
      qtyAvailable: 450,
    },
    {
      itemId: sirupPct.id,
      batchNumber: "SYP2602G",
      expiredDate: addMonths(10),
      fundingSourceId: srcApbd.id,
      storageLocationId: locRakB.id,
      unitPrice: 4800,
      qtyAvailable: 800, // Di bawah minStock 1000!
    },
  ];

  for (const b of sampleBatches) {
    const existing = await prisma.itemBatch.findFirst({
      where: {
        itemId: b.itemId,
        batchNumber: b.batchNumber,
      },
    });
    if (!existing) {
      const created = await prisma.itemBatch.create({
        data: { ...b, status: "active" },
      });
      await prisma.stockMovement.create({
        data: {
          itemId: created.itemId,
          itemBatchId: created.id,
          movementType: "IN",
          referenceType: "initial_seed",
          referenceId: created.id,
          referenceNumber: "SALDO-AWAL",
          qtyChange: created.qtyAvailable,
          balanceBefore: 0,
          balanceAfter: created.qtyAvailable,
          unitPrice: created.unitPrice,
          notes: "Saldo awal sistem IFK",
          createdBy: admin.id,
        },
      });
    }
  }

  console.log("Seeding selesai! Login default: admin@ifk.dinkes.go.id / ifk123456");
}

main()
  .catch((e) => {
    console.error("Gagal seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
