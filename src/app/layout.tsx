import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getCurrentSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "UPTD Gudang Farmasi — Dinkes Kabupaten Sukabumi",
  description:
    "Sistem Manajemen Gudang Farmasi UPTD Instalasi Farmasi Dinas Kesehatan Kabupaten Sukabumi (58 Puskesmas, Batch, FEFO, LPLPO, SBBK).",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#047857",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentSession();

  return (
    <html lang="id">
      <body>
        <AppShell user={session}>{children}</AppShell>
      </body>
    </html>
  );
}
