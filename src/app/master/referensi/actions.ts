"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function createFundingSourceAction(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!code || !name) throw new Error("Kode dan nama sumber dana wajib diisi");

  await prisma.fundingSource.create({ data: { code, name, description } });
  revalidatePath("/master/referensi");
  revalidatePath("/master");
}

export async function createStorageLocationAction(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const name = String(formData.get("name") ?? "").trim();
  const zone = String(formData.get("zone") ?? "gudang_utama");
  const minTempRaw = formData.get("minTemp");
  const maxTempRaw = formData.get("maxTemp");
  if (!code || !name) throw new Error("Kode dan nama rak wajib diisi");

  await prisma.storageLocation.create({
    data: {
      code,
      name,
      zone,
      minTemp: minTempRaw ? Number(minTempRaw) : null,
      maxTemp: maxTempRaw ? Number(maxTempRaw) : null,
    },
  });
  revalidatePath("/master/referensi");
  revalidatePath("/master");
}

export async function createSupplierAction(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "pbf");
  const phone = String(formData.get("phone") ?? "").trim() || null;
  if (!code || !name) throw new Error("Kode dan nama supplier wajib diisi");

  await prisma.supplier.create({ data: { code, name, type, phone } });
  revalidatePath("/master/referensi");
  revalidatePath("/master");
}
