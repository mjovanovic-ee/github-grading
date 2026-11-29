"use client";

import { Dugme } from "./Dugme";

type Svojstva = { stranica: number; poStranici: number; ukupno: number; naPromenu: (stranica: number) => void };

export function Paginacija({ stranica, poStranici, ukupno, naPromenu }: Svojstva) {
  const brojStranica = Math.max(1, Math.ceil(ukupno / poStranici));
  if (ukupno <= poStranici) return null;

  const od = (stranica - 1) * poStranici + 1;
  const doBroja = Math.min(stranica * poStranici, ukupno);
  return (
    <nav aria-label="Stranice" className="mt-4 flex items-center justify-between gap-4 text-sm">
      <p className="text-slate-500 dark:text-slate-400">
        {od}–{doBroja} od {ukupno}
      </p>
      <div className="flex items-center gap-2">
        <Dugme varijanta="sekundarno" velicina="malo" disabled={stranica <= 1} onClick={() => naPromenu(stranica - 1)}>
          Prethodna
        </Dugme>
        <span className="tabular-nums text-slate-600 dark:text-slate-300">
          {stranica} / {brojStranica}
        </span>
        <Dugme
          varijanta="sekundarno"
          velicina="malo"
          disabled={stranica >= brojStranica}
          onClick={() => naPromenu(stranica + 1)}
        >
          Sledeca
        </Dugme>
      </div>
    </nav>
  );
}
