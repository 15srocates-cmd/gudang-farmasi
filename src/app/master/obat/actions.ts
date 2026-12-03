"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createItemSchema = z.object({
  code: z.string().trim().min(2, "Kode minimal 2 karakter").max(30),
  name: z.string().trim().min(2, "Nama obat/BMHP wajib diisi").max(160),
  genericName: z.string().trim().optional(),
  categoryId: z.coerce.number().int().positive(),
  unitId: z.coerce.number().int().positive(),
  minStock: z.coerce.number().int().min(0).default(0),
  isColdChain: z.boolean().default(false),
  isNarcotic: z.boolean().default(false),
  isPsychotropic: z.boolean().default(false),
});

export async function createItemAction(formData: FormData) {
  const parsed = createItemSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    genericName: formData.get("genericName") || undefined,
    categoryId: formData.get("categoryId"),
    unitId: formData.get("unitId"),
    minStock: formData.get("minStock") || 0,
    isColdChain: formData.get("isColdChain") === "on",
    isNarcotic: formData.get("isNarcotic") === "on",
    isPsychotropic: formData.get("isPsychotropic") === "on",
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Data tidak valid");
  }

  await prisma.item.create({
    data: {
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
    },
  });

  revalidatePath("/master/obat");
  revalidatePath("/master");
  revalidatePath("/");
}

export async function toggleItemStatusAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const current = formData.get("isActive") === "true";
  if (!id) return;

  await prisma.item.update({
    where: { id },
    data: { isActive: !current },
  });

  revalidatePath("/master/obat");
  revalidatePath("/");
}
