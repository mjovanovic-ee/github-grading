"use client";

import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Tabela } from "@/komponente/Tabela";
import { useAkcija } from "@/hookovi/useAkcija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { Korisnik, OsnovniKorisnik, Predmet } from "@/tipovi/api";
import { PretragaKorisnika } from "./PretragaKorisnika";

type Svojstva = { predmet: Predmet; mozeDaDodaje: boolean; naPromenu: () => void };

export function TabNastavnici({ predmet, mozeDaDodaje, naPromenu }: Svojstva) {
  const obavesti = useObavestenja();
  const akcija = useAkcija();
  const [dodavanjeOtvoreno, setDodavanjeOtvoreno] = useState(false);
  const [dodaje, setDodaje] = useState<number | null>(null);
  const [zaUklanjanje, setZaUklanjanje] = useState<OsnovniKorisnik | null>(null);
  const nastavnici = predmet.nastavnici.map((n) => n.nastavnik);
  const putanja = `/api/predmeti/${predmet.id}/nastavnici`;

  const dodaj = async (nastavnik: Korisnik) => {
    setDodaje(nastavnik.id);
    const rezultat = await akcija.izvrsi("POST", putanja, { nastavnikId: nastavnik.id });
    setDodaje(null);
    if (rezultat) {
      obavesti("uspeh", `${nastavnik.ime} ${nastavnik.prezime} je dodat/a na predmet.`);
      setDodavanjeOtvoreno(false);
      naPromenu();
    }
  };

  const ukloni = async () => {
    if (!zaUklanjanje) return;
    const rezultat = await akcija.izvrsi("DELETE", `${putanja}/${zaUklanjanje.id}`);
    if (rezultat) {
      obavesti("uspeh", "Nastavnik je uklonjen sa predmeta.");
      setZaUklanjanje(null);
      naPromenu();
    }
  };

  return (
    <>
      {mozeDaDodaje && (
        <div className="mb-4 flex justify-end">
          <Dugme onClick={() => { akcija.ponistiGresku(); setDodavanjeOtvoreno(true); }}>Dodaj nastavnika</Dugme>
        </div>
      )}
      <Tabela
        kolone={[
          { kljuc: "ime", naslov: "Nastavnik", prikaz: (n) => `${n.ime} ${n.prezime}` },
          { kljuc: "email", naslov: "Email", prikaz: (n) => n.email },
          {
            kljuc: "akcija",
            naslov: "",
            poravnanje: "desno",
            prikaz: (n) =>
              nastavnici.length > 1 ? (
                <Dugme velicina="malo" varijanta="tiho" onClick={() => { akcija.ponistiGresku(); setZaUklanjanje(n); }}>
                  Ukloni
                </Dugme>
              ) : (
                <span className="text-xs text-slate-500" title="Predmet mora imati bar jednog nastavnika">
                  jedini nastavnik
                </span>
              ),
          },
        ]}
        redovi={nastavnici}
        kljucReda={(n) => n.id}
      />

      <ModalniProzor otvoren={dodavanjeOtvoreno} naZatvaranje={() => setDodavanjeOtvoreno(false)} naslov="Dodavanje nastavnika">
        {akcija.greska && <div className="mb-3"><PorukaOGresci greska={akcija.greska} /></div>}
        <PretragaKorisnika uloga="NASTAVNIK" iskljuci={nastavnici.map((n) => n.id)} tekstDugmeta="Dodaj" naIzbor={dodaj} zauzet={dodaje} />
      </ModalniProzor>

      <ModalPotvrde
        otvoren={zaUklanjanje !== null}
        naslov="Uklanjanje nastavnika"
        tekstPotvrde="Ukloni"
        naPotvrdu={ukloni}
        naOtkazivanje={() => setZaUklanjanje(null)}
        salje={akcija.salje}
      >
        <p>
          Ukloniti {zaUklanjanje?.ime} {zaUklanjanje?.prezime} sa predmeta {predmet.sifra}?
        </p>
        {akcija.greska && <div className="mt-3"><PorukaOGresci greska={akcija.greska} /></div>}
      </ModalPotvrde>
    </>
  );
}
