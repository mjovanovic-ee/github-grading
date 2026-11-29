"use client";

import { useState, type FormEvent } from "react";
import type { GreskaApi } from "@/api/klijent";
import { imaGresaka, type Greske } from "@/pomocno/validacija";
import { Dugme } from "./Dugme";
import { GreskaForme } from "./GreskaForme";
import { PoljeZaTekst, PoljeZaUnos } from "./PoljeZaUnos";

export type PodaciPredmeta = { sifra: string; naziv: string; opis: string | null; skolskaGodina: string };
type Polje = "sifra" | "naziv" | "skolskaGodina";

type Svojstva = {
  pocetno?: PodaciPredmeta;
  naSlanje: (podaci: PodaciPredmeta) => void;
  naOtkazivanje: () => void;
  salje: boolean;
  greska: GreskaApi | null;
};

// Tekuca skolska godina: od oktobra pocinje nova (npr. 2026/2027).
function tekucaGodina() {
  const d = new Date();
  const pocetak = d.getMonth() >= 9 ? d.getFullYear() : d.getFullYear() - 1;
  return `${pocetak}/${pocetak + 1}`;
}

// Forma za kreiranje i izmenu predmeta (u modalnom prozoru).
export function FormaPredmeta({ pocetno, naSlanje, naOtkazivanje, salje, greska }: Svojstva) {
  const [podaci, setPodaci] = useState(
    pocetno ?? { sifra: "", naziv: "", opis: "", skolskaGodina: tekucaGodina() },
  );
  const [greske, setGreske] = useState<Greske<Polje>>({});

  const posalji = (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    const nove: Greske<Polje> = {
      sifra: !podaci.sifra.trim() ? "Unesite sifru predmeta." : undefined,
      naziv: !podaci.naziv.trim() ? "Unesite naziv predmeta." : undefined,
      skolskaGodina: !/^\d{4}\/\d{4}$/.test(podaci.skolskaGodina.trim()) ? "Unesite godinu u obliku 2026/2027." : undefined,
    };
    setGreske(nove);
    if (imaGresaka(nove)) return;
    naSlanje({
      sifra: podaci.sifra.trim(),
      naziv: podaci.naziv.trim(),
      opis: podaci.opis?.trim() || null,
      skolskaGodina: podaci.skolskaGodina.trim(),
    });
  };

  const greskaSifre = greska?.kod === "KONFLIKT" ? greska.message : greska?.porukaZaPolje("sifra");

  return (
    <form onSubmit={posalji} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <PoljeZaUnos oznaka="Sifra" value={podaci.sifra} onChange={(d) => setPodaci({ ...podaci, sifra: d.target.value })} greska={greske.sifra ?? greskaSifre} placeholder="IT-350" obavezno autoFocus />
        <PoljeZaUnos oznaka="Skolska godina" value={podaci.skolskaGodina} onChange={(d) => setPodaci({ ...podaci, skolskaGodina: d.target.value })} greska={greske.skolskaGodina} obavezno />
      </div>
      <PoljeZaUnos oznaka="Naziv" value={podaci.naziv} onChange={(d) => setPodaci({ ...podaci, naziv: d.target.value })} greska={greske.naziv} obavezno />
      <PoljeZaTekst oznaka="Opis" value={podaci.opis ?? ""} onChange={(d) => setPodaci({ ...podaci, opis: d.target.value })} />
      {greska && !greskaSifre && <GreskaForme poruka={greska.message} />}
      <div className="flex justify-end gap-2">
        <Dugme varijanta="sekundarno" onClick={naOtkazivanje}>
          Otkazi
        </Dugme>
        <Dugme type="submit" ucitava={salje}>
          Sacuvaj
        </Dugme>
      </div>
    </form>
  );
}
