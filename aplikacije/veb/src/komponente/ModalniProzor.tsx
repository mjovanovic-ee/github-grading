"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type Svojstva = {
  otvoren: boolean;
  naZatvaranje: () => void;
  naslov: string;
  children: ReactNode;
  podnozje?: ReactNode; // dugmad (npr. Otkazi / Sacuvaj)
};

// Koristi ugradjeni <dialog>: browser sam drzi fokus unutar prozora i zatvara ga tasterom Escape.
export function ModalniProzor({ otvoren, naZatvaranje, naslov, children, podnozje }: Svojstva) {
  const dijalog = useRef<HTMLDialogElement>(null);
  const idNaslova = useId();

  useEffect(() => {
    const element = dijalog.current;
    if (!element) return;
    if (otvoren && !element.open) {
      element.showModal();
      // <dialog> sam fokusira prvo dugme (zatvaranje); korisniku je korisnije prvo polje forme.
      element.querySelector<HTMLElement>("input, textarea, select")?.focus();
    }
    if (!otvoren && element.open) element.close();
  }, [otvoren]);

  return (
    <dialog
      ref={dijalog}
      onClose={naZatvaranje}
      // Klik na zatamnjenu pozadinu (sam <dialog>, ne njegov sadrzaj) zatvara prozor.
      onClick={(dogadjaj) => dogadjaj.target === dijalog.current && naZatvaranje()}
      aria-labelledby={idNaslova}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="p-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={idNaslova} className="text-lg font-semibold">
            {naslov}
          </h2>
          <button
            type="button"
            onClick={naZatvaranje}
            aria-label="Zatvori"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {otvoren && children}
      </div>
      {podnozje && (
        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">{podnozje}</div>
      )}
    </dialog>
  );
}
