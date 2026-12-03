"use client";

import { useState, useTransition } from "react";
import { Zap } from "lucide-react";
import { generateSbbkFromLplpoAction } from "./actions";

export function GenerateSbbkButton({ lplpoId }: { lplpoId: number }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    setError(null);
    startTransition(async () => {
      const res = await generateSbbkFromLplpoAction(lplpoId);
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
      >
        <Zap className="h-3.5 w-3.5" />
        {isPending ? "Mengalokasikan FEFO..." : "Terbitkan SBBK (Auto-FEFO)"}
      </button>
      {error && (
        <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
