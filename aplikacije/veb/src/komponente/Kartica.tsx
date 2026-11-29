import type { ReactNode } from "react";

type Svojstva = {
  naslov?: ReactNode;
  opis?: ReactNode;
  akcije?: ReactNode; // dugmad u zaglavlju kartice
  children?: ReactNode;
  className?: string;
};

export function Kartica({ naslov, opis, akcije, children, className = "" }: Svojstva) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {(naslov || akcije) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {naslov && <h2 className="text-base font-semibold">{naslov}</h2>}
            {opis && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{opis}</p>}
          </div>
          {akcije && <div className="flex flex-wrap gap-2">{akcije}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
