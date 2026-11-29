"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Tip = "uspeh" | "greska" | "info";
type Obavestenje = { id: number; tip: Tip; poruka: string };

const TRAJANJE_MS = 4000;
const KontekstObavestenja = createContext<((tip: Tip, poruka: string) => void) | null>(null);

const stilovi: Record<Tip, string> = {
  uspeh: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  greska: "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
  info: "border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
};

// Kratke poruke u donjem desnom uglu (npr. "Komentar je sacuvan"), nestaju posle nekoliko sekundi.
export function ObavestenjaProvajder({ children }: { children: ReactNode }) {
  const [obavestenja, setObavestenja] = useState<Obavestenje[]>([]);

  const ukloni = useCallback((id: number) => setObavestenja((lista) => lista.filter((o) => o.id !== id)), []);
  const prikazi = useCallback(
    (tip: Tip, poruka: string) => {
      const id = Date.now() + Math.random();
      setObavestenja((lista) => [...lista, { id, tip, poruka }]);
      setTimeout(() => ukloni(id), TRAJANJE_MS);
    },
    [ukloni],
  );

  return (
    <KontekstObavestenja.Provider value={prikazi}>
      {children}
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {obavestenja.map((o) => (
          <div
            key={o.id}
            role={o.tip === "greska" ? "alert" : "status"}
            className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${stilovi[o.tip]}`}
          >
            <span>{o.poruka}</span>
            <button type="button" onClick={() => ukloni(o.id)} aria-label="Zatvori obavestenje" className="opacity-60 hover:opacity-100">
              ×
            </button>
          </div>
        ))}
      </div>
    </KontekstObavestenja.Provider>
  );
}

export function useObavestenja() {
  const prikazi = useContext(KontekstObavestenja);
  if (!prikazi) throw new Error("useObavestenja mora biti unutar ObavestenjaProvajder.");
  return prikazi;
}
