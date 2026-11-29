import type { ReactNode } from "react";

export type Kolona<T> = {
  kljuc: string;
  naslov: string;
  prikaz: (red: T) => ReactNode;
  poravnanje?: "levo" | "desno";
};

type Svojstva<T> = {
  kolone: Kolona<T>[];
  redovi: T[];
  kljucReda: (red: T) => string | number;
  porukaKadaJePrazno?: string;
};

export function Tabela<T>({ kolone, redovi, kljucReda, porukaKadaJePrazno = "Nema podataka." }: Svojstva<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          <tr>
            {kolone.map((k) => (
              <th key={k.kljuc} scope="col" className={`px-4 py-3 font-medium ${k.poravnanje === "desno" ? "text-right" : ""}`}>
                {k.naslov}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {redovi.length === 0 ? (
            <tr>
              <td colSpan={kolone.length} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                {porukaKadaJePrazno}
              </td>
            </tr>
          ) : (
            redovi.map((red) => (
              <tr key={kljucReda(red)} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                {kolone.map((k) => (
                  <td key={k.kljuc} className={`px-4 py-3 ${k.poravnanje === "desno" ? "text-right tabular-nums" : ""}`}>
                    {k.prikaz(red)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
