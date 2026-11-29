import type { ReactNode } from "react";

export function NaslovStranice({ naslov, opis, akcije, iznad }: { naslov: ReactNode; opis?: ReactNode; akcije?: ReactNode; iznad?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {iznad && <div className="mb-1 text-sm text-slate-500 dark:text-slate-400">{iznad}</div>}
        <h1 className="text-2xl font-semibold tracking-tight">{naslov}</h1>
        {opis && <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{opis}</div>}
      </div>
      {akcije && <div className="flex flex-wrap gap-2">{akcije}</div>}
    </div>
  );
}
