"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
  Menu,
  Pill,
  Building2,
  SlidersHorizontal,
  ShieldCheck,
  History,
  ClipboardCheck,
  Flame,
  BarChart3,
  LogOut,
} from "lucide-react";
import { USER_ROLES } from "@/lib/constants";
import { logoutAction } from "@/app/login/actions";

interface SessionUser {
  userId: number;
  name: string;
  email: string;
  role: string;
}

const desktopSections = [
  {
    label: "Utama",
    items: [
      { href: "/", label: "Beranda", icon: LayoutDashboard },
      { href: "/stok", label: "Stok & Batch (FEFO)", icon: Boxes },
      { href: "/laporan", label: "Laporan & Ekspor", icon: BarChart3 },
    ],
  },
  {
    label: "Transaksi Gudang",
    items: [
      { href: "/penerimaan", label: "Penerimaan Barang", icon: ArrowDownToLine },
      { href: "/distribusi", label: "LPLPO & SBBK", icon: ArrowUpFromLine },
      { href: "/kartu-stok", label: "Kartu Stok", icon: History },
      { href: "/opname", label: "Stock Opname", icon: ClipboardCheck },
      { href: "/pemusnahan", label: "Karantina & Musnah", icon: Flame },
    ],
  },
  {
    label: "Master Data",
    items: [
      { href: "/master/obat", label: "Obat & BMHP", icon: Pill },
      { href: "/master/puskesmas", label: "Puskesmas / Unit", icon: Building2 },
      { href: "/master/referensi", label: "Sumber Dana, Rak & PBF", icon: SlidersHorizontal },
    ],
  },
];

const mobileNavItems = [
  { href: "/", label: "Beranda", icon: LayoutDashboard },
  { href: "/stok", label: "Stok", icon: Boxes },
  { href: "/penerimaan", label: "Masuk", icon: ArrowDownToLine },
  { href: "/distribusi", label: "Keluar", icon: ArrowUpFromLine },
  { href: "/master", label: "Menu", icon: Menu },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
}) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const roleLabel =
    user && user.role in USER_ROLES
      ? USER_ROLES[user.role as keyof typeof USER_ROLES]
      : "Petugas IFK";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white print:hidden">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">UPTD Gudang Farmasi</p>
            <p className="truncate text-xs text-slate-500">Dinkes Kab. Sukabumi</p>
          </div>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {desktopSections.map((section) => (
            <div key={section.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {section.label}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-emerald-700" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800">
                {user?.name ?? "Petugas IFK"}
              </p>
              <p className="truncate text-[11px] text-slate-500">{roleLabel}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Keluar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden print:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900">
              UPTD Gudang Farmasi
            </p>
            <p className="text-[11px] leading-tight text-slate-500">
              Dinkes Kab. Sukabumi
            </p>
          </div>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </form>
      </header>

      {/* Main Content */}
      <main className="pb-24 lg:pb-10 lg:pl-64 print:pb-0 print:pl-0">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden print:hidden">
        <div className="grid grid-cols-5">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? "text-emerald-700" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
