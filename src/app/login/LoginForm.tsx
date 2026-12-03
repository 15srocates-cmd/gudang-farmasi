"use client";

import { useActionState } from "react";
import { ShieldCheck, LogIn } from "lucide-react";
import { loginAction } from "./actions";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            UPTD Gudang Farmasi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Dinas Kesehatan Kabupaten Sukabumi
          </p>
        </div>

        {state?.error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {state.error}
          </div>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Petugas IFK
            </label>
            <input
              type="email"
              name="email"
              required
              defaultValue="admin@ifk.dinkes.go.id"
              placeholder="nama@ifk.dinkes.go.id"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              defaultValue="ifk123456"
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isPending ? "Memverifikasi..." : "Masuk ke Sistem"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Akun Awal (Password: ifk123456):</p>
          <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
            <li>&bull; admin@ifk.dinkes.go.id (Admin)</li>
            <li>&bull; apoteker@ifk.dinkes.go.id (Apoteker PJ)</li>
            <li>&bull; gudang@ifk.dinkes.go.id (Petugas Gudang)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
