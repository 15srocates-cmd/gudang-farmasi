"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const facilitySchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(2).max(160),
  type: z.enum(["puskesmas", "pustu", "rsud", "klinik", "program"]),
  district: z.string().trim().optional(),
  picName: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
});

export async function createFacilityAction(formData: FormData) {
  const parsed = facilitySchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    type: formData.get("type") || "puskesmas",
    district: formData.get("district") || undefined,
    picName: formData.get("picName") || undefined,
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Data puskesmas tidak valid");
  }

  await prisma.healthFacility.create({
    data: {
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
    },
  });

  revalidatePath("/master/puskesmas");
  revalidatePath("/master");
  revalidatePath("/");
}
