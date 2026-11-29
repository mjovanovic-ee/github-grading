"use client";

import { useOdbrojavanje } from "@/hookovi/useOdbrojavanje";
import { formatirajDatumIVreme } from "@/pomocno/datum";

const dvocifreno = (n: number) => String(n).padStart(2, "0");

// Odbrojavanje do roka koje se osvezava svake sekunde; boja upozorava kada je rok blizu (manje od 3 dana) ili prosao.
export function Odbrojavanje({ rok }: { rok: string }) {
  const preostalo = useOdbrojavanje(rok);
  if (!preostalo) return null;
  const { istekao, blizu, dani, sati, minuti, sekunde } = preostalo;

  const boja = istekao
    ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
    : blizu
      ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
      : "border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100";

  const delovi = [
    { vrednost: dani, naziv: "dana" },
    { vrednost: sati, naziv: "sati" },
    { vrednost: minuti, naziv: "min" },
    { vrednost: sekunde, naziv: "sek" },
  ];

  return (
    <div className={`inline-flex flex-col gap-2 rounded-xl border px-4 py-3 ${boja}`}>
      <p className="text-xs font-medium tracking-wide uppercase opacity-80">
        {istekao ? "Rok je istekao pre" : blizu ? "Rok uskoro istice" : "Do roka je ostalo"}
      </p>
      {/* Citac ekrana ne cita promenu svake sekunde (aria-live="off"), vec samo opis roka ispod. */}
      <div role="timer" aria-live="off" className="flex gap-3 tabular-nums">
        {delovi.map((d) => (
          <div key={d.naziv} className="text-center">
            <span className="block text-2xl font-semibold">{d.naziv === "dana" ? d.vrednost : dvocifreno(d.vrednost)}</span>
            <span className="text-xs opacity-70">{d.naziv}</span>
          </div>
        ))}
      </div>
      <p className="text-xs opacity-80">Rok: {formatirajDatumIVreme(rok)}</p>
    </div>
  );
}
