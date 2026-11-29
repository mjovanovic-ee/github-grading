"use client";

import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import type { Korisnik, Stranica, Uloga } from "@/tipovi/api";

type Svojstva = {
  uloga: Uloga;
  iskljuci: number[]; // vec dodati (ne nude se ponovo)
  tekstDugmeta: string;
  naIzbor: (korisnik: Korisnik) => void;
  zauzet?: number | null; // id korisnika koji se upravo dodaje
};

// Pretraga korisnika po imenu, prezimenu ili email-u (u modalu za upis studenta / dodavanje nastavnika).
export function PretragaKorisnika({ uloga, iskljuci, tekstDugmeta, naIzbor, zauzet }: Svojstva) {
  const [pretraga, setPretraga] = useState("");
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const { podaci, greska, ucitava } = usePodaci<Stranica<Korisnik>>("/api/korisnici", { uloga, pretraga: odlozena, poStranici: 8 });
  const ponuda = podaci?.stavke.filter((k) => k.aktivan && !iskljuci.includes(k.id)) ?? [];

  return (
    <div className="space-y-3">
      <PoljeZaUnos oznaka="Pretraga" type="search" placeholder="Ime, prezime ili email" value={pretraga} onChange={(d) => setPretraga(d.target.value)} autoFocus />
      {greska && <PorukaOGresci greska={greska} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci && (
        <ul className="max-h-72 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {ponuda.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-slate-500">Nema korisnika za prikaz.</li>
          ) : (
            ponuda.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {k.ime} {k.prezime}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{k.email}</p>
                </div>
                <Dugme velicina="malo" varijanta="sekundarno" ucitava={zauzet === k.id} onClick={() => naIzbor(k)}>
                  {tekstDugmeta}
                </Dugme>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
