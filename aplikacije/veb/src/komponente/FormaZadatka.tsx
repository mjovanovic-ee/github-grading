"use client";

import { useState, type FormEvent } from "react";
import type { GreskaApi } from "@/api/klijent";
import { izPoljaDatuma, zaPoljeDatuma } from "@/pomocno/datum";
import { imaGresaka, type Greske } from "@/pomocno/validacija";
import { Dugme } from "./Dugme";
import { GreskaForme } from "./GreskaForme";
import { PoljeZaTekst, PoljeZaUnos } from "./PoljeZaUnos";

export type PodaciZadatka = { naslov: string; opis: string; rok: string; maksVelicinaTima: number };
type Polje = "naslov" | "opis" | "rok" | "maksVelicinaTima";

type Svojstva = {
  pocetno?: PodaciZadatka;
  naSlanje: (podaci: PodaciZadatka) => void;
  naOtkazivanje: () => void;
  salje: boolean;
  greska: GreskaApi | null;
};

// Forma za kreiranje i izmenu zadatka; rok se unosi u lokalnom vremenu, a API dobija ISO datum.
export function FormaZadatka({ pocetno, naSlanje, naOtkazivanje, salje, greska }: Svojstva) {
  const [podaci, setPodaci] = useState({
    naslov: pocetno?.naslov ?? "",
    opis: pocetno?.opis ?? "",
    rok: pocetno ? zaPoljeDatuma(pocetno.rok) : "",
    maksVelicinaTima: String(pocetno?.maksVelicinaTima ?? 3),
  });
  const [greske, setGreske] = useState<Greske<Polje>>({});

  const posalji = (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    const velicina = Number(podaci.maksVelicinaTima);
    const nove: Greske<Polje> = {
      naslov: !podaci.naslov.trim() ? "Unesite naslov." : undefined,
      opis: !podaci.opis.trim() ? "Unesite opis zadatka." : undefined,
      rok: !podaci.rok ? "Izaberite rok." : undefined,
      maksVelicinaTima: !Number.isInteger(velicina) || velicina < 1 || velicina > 10 ? "Unesite broj od 1 do 10." : undefined,
    };
    setGreske(nove);
    if (imaGresaka(nove)) return;
    naSlanje({ naslov: podaci.naslov.trim(), opis: podaci.opis.trim(), rok: izPoljaDatuma(podaci.rok), maksVelicinaTima: velicina });
  };

  return (
    <form onSubmit={posalji} noValidate className="space-y-4">
      <PoljeZaUnos oznaka="Naslov" value={podaci.naslov} onChange={(d) => setPodaci({ ...podaci, naslov: d.target.value })} greska={greske.naslov} obavezno autoFocus />
      <PoljeZaTekst oznaka="Opis" value={podaci.opis} onChange={(d) => setPodaci({ ...podaci, opis: d.target.value })} greska={greske.opis} obavezno />
      <div className="grid gap-4 sm:grid-cols-2">
        <PoljeZaUnos oznaka="Rok" type="datetime-local" value={podaci.rok} onChange={(d) => setPodaci({ ...podaci, rok: d.target.value })} greska={greske.rok} obavezno />
        <PoljeZaUnos
          oznaka="Najveca velicina tima"
          type="number"
          min={1}
          max={10}
          value={podaci.maksVelicinaTima}
          onChange={(d) => setPodaci({ ...podaci, maksVelicinaTima: d.target.value })}
          greska={greske.maksVelicinaTima}
          obavezno
        />
      </div>
      {greska && <GreskaForme poruka={greska.message} />}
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
