import type { ReactNode } from "react";

export function PrazanPrikaz({ naslov, opis, akcija }: { naslov: string; opis?: string; akcija?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700">
      <p className="font-medium">{naslov}</p>
      {opis && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{opis}</p>}
      {akcija && <div className="mt-4">{akcija}</div>}
    </div>
  );
}
