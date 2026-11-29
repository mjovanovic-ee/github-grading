"use client";

import { useId, useRef, type KeyboardEvent } from "react";

type Svojstva<K extends string> = {
  stavke: { kljuc: K; naziv: string }[];
  aktivan: K;
  naPromenu: (kljuc: K) => void;
};

// Kartice (tabovi) sa podrskom za strelice levo/desno na tastaturi.
export function Tabovi<K extends string>({ stavke, aktivan, naPromenu }: Svojstva<K>) {
  const id = useId();
  const dugmad = useRef<(HTMLButtonElement | null)[]>([]);

  const naTaster = (dogadjaj: KeyboardEvent, indeks: number) => {
    const pomeraj = dogadjaj.key === "ArrowRight" ? 1 : dogadjaj.key === "ArrowLeft" ? -1 : 0;
    if (!pomeraj) return;
    const novi = (indeks + pomeraj + stavke.length) % stavke.length;
    naPromenu(stavke[novi].kljuc);
    dugmad.current[novi]?.focus();
  };

  return (
    <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
      {stavke.map((stavka, indeks) => {
        const izabran = stavka.kljuc === aktivan;
        return (
          <button
            key={stavka.kljuc}
            ref={(el) => {
              dugmad.current[indeks] = el;
            }}
            id={`${id}-${stavka.kljuc}`}
            role="tab"
            type="button"
            aria-selected={izabran}
            tabIndex={izabran ? 0 : -1}
            onClick={() => naPromenu(stavka.kljuc)}
            onKeyDown={(d) => naTaster(d, indeks)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${
              izabran
                ? "border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {stavka.naziv}
          </button>
        );
      })}
    </div>
  );
}
