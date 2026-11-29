"use client";

import { useState, type FormEvent } from "react";
import type { GreskaApi } from "@/api/klijent";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import type { Kriterijum } from "@/tipovi/api";

type Red = { kljuc: number; naziv: string; opis: string; maksPoena: string };
export type PodaciKriterijuma = { naziv: string; opis: string | null; maksPoena: number };

type Svojstva = {
  pocetno: Kriterijum[];
  naSlanje: (kriterijumi: PodaciKriterijuma[]) => void;
  naOtkazivanje: () => void;
  salje: boolean;
  greska: GreskaApi | null;
};

let sledeciKljuc = 1;
const noviRed = (k?: Kriterijum): Red => ({
  kljuc: sledeciKljuc++,
  naziv: k?.naziv ?? "",
  opis: k?.opis ?? "",
  maksPoena: k ? String(k.maksPoena) : "",
});

// Uredjivanje cele rubrike: kriterijumi se dodaju, brisu i pomeraju; zbir poena se racuna dok se kuca.
export function UredjivacRubrike({ pocetno, naSlanje, naOtkazivanje, salje, greska }: Svojstva) {
  const [redovi, setRedovi] = useState<Red[]>(() => (pocetno.length ? pocetno.map(noviRed) : [noviRed()]));
  const [greske, setGreske] = useState<Record<number, { naziv?: string; maksPoena?: string }>>({});

  const izmeni = (kljuc: number, polje: keyof Omit<Red, "kljuc">, vrednost: string) =>
    setRedovi((r) => r.map((red) => (red.kljuc === kljuc ? { ...red, [polje]: vrednost } : red)));
  const pomeri = (indeks: number, smer: -1 | 1) =>
    setRedovi((r) => {
      const novi = [...r];
      [novi[indeks], novi[indeks + smer]] = [novi[indeks + smer], novi[indeks]];
      return novi;
    });
  const ukupno = redovi.reduce((zbir, r) => zbir + (Number(r.maksPoena) || 0), 0);

  const posalji = (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    const nove: typeof greske = {};
    for (const r of redovi) {
      const poeni = Number(r.maksPoena);
      const g = {
        naziv: !r.naziv.trim() ? "Unesite naziv." : undefined,
        maksPoena: !Number.isInteger(poeni) || poeni < 1 || poeni > 1000 ? "Od 1 do 1000." : undefined,
      };
      if (g.naziv || g.maksPoena) nove[r.kljuc] = g;
    }
    setGreske(nove);
    if (Object.keys(nove).length > 0) return;
    naSlanje(redovi.map((r) => ({ naziv: r.naziv.trim(), opis: r.opis.trim() || null, maksPoena: Number(r.maksPoena) })));
  };

  return (
    <form onSubmit={posalji} noValidate className="space-y-4">
      <ol className="space-y-3">
        {redovi.map((red, indeks) => (
          <li key={red.kljuc} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
              <PoljeZaUnos
                oznaka={`Kriterijum ${indeks + 1}`}
                value={red.naziv}
                onChange={(d) => izmeni(red.kljuc, "naziv", d.target.value)}
                greska={greske[red.kljuc]?.naziv}
                obavezno
              />
              <PoljeZaUnos
                oznaka="Maks. poena"
                type="number"
                min={1}
                max={1000}
                value={red.maksPoena}
                onChange={(d) => izmeni(red.kljuc, "maksPoena", d.target.value)}
                greska={greske[red.kljuc]?.maksPoena}
                obavezno
              />
            </div>
            <div className="mt-3">
              <PoljeZaUnos oznaka="Opis (opciono)" value={red.opis} onChange={(d) => izmeni(red.kljuc, "opis", d.target.value)} />
            </div>
            <div className="mt-2 flex justify-end gap-1">
              <Dugme velicina="malo" varijanta="tiho" disabled={indeks === 0} onClick={() => pomeri(indeks, -1)} aria-label={`Pomeri kriterijum ${indeks + 1} gore`}>
                ↑
              </Dugme>
              <Dugme velicina="malo" varijanta="tiho" disabled={indeks === redovi.length - 1} onClick={() => pomeri(indeks, 1)} aria-label={`Pomeri kriterijum ${indeks + 1} dole`}>
                ↓
              </Dugme>
              <Dugme velicina="malo" varijanta="tiho" disabled={redovi.length === 1} onClick={() => setRedovi((r) => r.filter((x) => x.kljuc !== red.kljuc))}>
                Ukloni
              </Dugme>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Dugme varijanta="sekundarno" velicina="malo" disabled={redovi.length >= 20} onClick={() => setRedovi((r) => [...r, noviRed()])}>
          + Dodaj kriterijum
        </Dugme>
        <p className="text-sm">
          Ukupno: <strong className="tabular-nums">{ukupno}</strong> poena
        </p>
      </div>
      {greska && <GreskaForme poruka={greska.message} />}
      <div className="flex justify-end gap-2">
        <Dugme varijanta="sekundarno" onClick={naOtkazivanje}>
          Otkazi
        </Dugme>
        <Dugme type="submit" ucitava={salje}>
          Sacuvaj rubriku
        </Dugme>
      </div>
    </form>
  );
}
