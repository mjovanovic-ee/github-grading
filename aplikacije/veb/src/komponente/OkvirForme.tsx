import type { ReactNode } from "react";

// Uski centrirani okvir za forme prijave i registracije.
export function OkvirForme({ naslov, opis, children, podnozje }: { naslov: string; opis?: string; children: ReactNode; podnozje?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-semibold">{naslov}</h1>
        {opis && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{opis}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {podnozje && <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">{podnozje}</p>}
    </div>
  );
}
