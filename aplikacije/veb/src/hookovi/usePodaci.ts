"use client";

import { useCallback, useEffect, useState } from "react";
import { GreskaApi, pozovi } from "@/api/klijent";

type Parametri = Record<string, string | number | undefined | null>;

// Ucitava podatke sa API-ja i ponovo ih ucitava kada se promene putanja ili parametri.
// Putanja null znaci "jos ne ucitavaj" (npr. dok ne znamo id).
// Pri promeni parametara (filter, strana) prethodni podaci ostaju vidljivi dok stizu novi; pri promeni
// putanje (drugi resurs, npr. komitovi -> pull zahtevi) stari podaci se ne vracaju, jer su drugog oblika.
export function usePodaci<T>(putanja: string | null, parametri?: Parametri) {
  const [stanje, setStanje] = useState<{ putanja: string | null; podaci: T | null }>({ putanja: null, podaci: null });
  const [stanjeGreske, setGreska] = useState<{ putanja: string | null; greska: GreskaApi | null }>({ putanja: null, greska: null });
  const [ucitava, setUcitava] = useState(putanja !== null);
  const [verzija, setVerzija] = useState(0);
  const kljucParametara = JSON.stringify(parametri ?? {});

  useEffect(() => {
    if (putanja === null) return;
    let otkazano = false;
    setUcitava(true);
    pozovi<T>(putanja, { parametri: JSON.parse(kljucParametara) })
      .then((rezultat) => {
        if (!otkazano) {
          setStanje({ putanja, podaci: rezultat });
          setGreska({ putanja, greska: null });
        }
      })
      .catch((izuzetak) => {
        if (!otkazano) {
          const greska = izuzetak instanceof GreskaApi ? izuzetak : new GreskaApi("INTERNA_GRESKA", String(izuzetak), 0);
          setGreska({ putanja, greska });
          // Npr. zapis je u medjuvremenu obrisan (404): stari podaci vise ne vaze.
          setStanje({ putanja, podaci: null });
        }
      })
      .finally(() => {
        if (!otkazano) setUcitava(false);
      });
    // Odgovor zastarelog zahteva (korisnik je u medjuvremenu promenio filter) se odbacuje.
    return () => {
      otkazano = true;
    };
  }, [putanja, kljucParametara, verzija]);

  const osvezi = useCallback(() => setVerzija((v) => v + 1), []);
  const podaci = stanje.putanja === putanja ? stanje.podaci : null;
  const greska = stanjeGreske.putanja === putanja ? stanjeGreske.greska : null;
  return { podaci, greska, ucitava, osvezi };
}
