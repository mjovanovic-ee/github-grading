"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { FormaPredmeta, type PodaciPredmeta } from "@/komponente/FormaPredmeta";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { TabNastavnici } from "@/komponente/predmet/TabNastavnici";
import { TabStudenti } from "@/komponente/predmet/TabStudenti";
import { TabZadaci } from "@/komponente/predmet/TabZadaci";
import { Tabovi } from "@/komponente/Tabovi";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { Predmet } from "@/tipovi/api";

type Tab = "zadaci" | "studenti" | "nastavnici";

export default function DetaljiPredmeta() {
  const { id } = useParams<{ id: string }>();
  const { korisnik } = useAutentifikacija();
  const router = useRouter();
  const obavesti = useObavestenja();
  const { podaci: predmet, greska, ucitava, osvezi } = usePodaci<Predmet>(`/api/predmeti/${id}`);
  const izmena = useAkcija<Predmet>();
  const brisanje = useAkcija();
  const [tab, setTab] = useState<Tab>("zadaci");
  const [izmenaOtvorena, setIzmenaOtvorena] = useState(false);
  const [brisanjeOtvoreno, setBrisanjeOtvoreno] = useState(false);

  if (greska) return <PorukaOGresci greska={greska} ponovo={osvezi} />;
  if (ucitava && !predmet) return <Ucitavanje />;
  if (!predmet || !korisnik) return null;

  // Admin i nastavnici koji predaju predmet upravljaju njime (isto pravilo kao na API-ju).
  const upravljac = korisnik.uloga === "ADMIN" || predmet.nastavnici.some((n) => n.nastavnik.id === korisnik.id);
  const tabovi = [
    { kljuc: "zadaci" as const, naziv: `Zadaci (${predmet._count.zadaci})` },
    ...(upravljac
      ? [
          { kljuc: "studenti" as const, naziv: `Studenti (${predmet._count.upisi})` },
          { kljuc: "nastavnici" as const, naziv: `Nastavnici (${predmet.nastavnici.length})` },
        ]
      : []),
  ];

  const sacuvaj = async (podaci: PodaciPredmeta) => {
    if (await izmena.izvrsi("PUT", `/api/predmeti/${predmet.id}`, podaci)) {
      obavesti("uspeh", "Predmet je izmenjen.");
      setIzmenaOtvorena(false);
      osvezi();
    }
  };

  const obrisi = async () => {
    if (await brisanje.izvrsi("DELETE", `/api/predmeti/${predmet.id}`)) {
      obavesti("uspeh", `Predmet ${predmet.sifra} je obrisan.`);
      router.replace("/predmeti");
    }
  };

  return (
    <>
      <NaslovStranice
        iznad={`${predmet.sifra} · ${predmet.skolskaGodina}`}
        naslov={predmet.naziv}
        opis={
          <>
            {predmet.opis && <p className="max-w-3xl whitespace-pre-line">{predmet.opis}</p>}
            <p className="mt-1">Nastavnici: {predmet.nastavnici.map((n) => `${n.nastavnik.ime} ${n.nastavnik.prezime}`).join(", ")}</p>
          </>
        }
        akcije={
          upravljac && (
            <>
              <Dugme varijanta="sekundarno" onClick={() => { izmena.ponistiGresku(); setIzmenaOtvorena(true); }}>Izmeni</Dugme>
              {korisnik.uloga === "ADMIN" && (
                <Dugme varijanta="opasno" onClick={() => { brisanje.ponistiGresku(); setBrisanjeOtvoreno(true); }}>Obrisi</Dugme>
              )}
            </>
          )
        }
      />

      {tabovi.length > 1 && <Tabovi stavke={tabovi} aktivan={tab} naPromenu={setTab} />}
      {tab === "zadaci" && <TabZadaci predmetId={predmet.id} upravljac={upravljac} />}
      {tab === "studenti" && upravljac && <TabStudenti predmetId={predmet.id} naPromenu={osvezi} />}
      {tab === "nastavnici" && upravljac && (
        <TabNastavnici predmet={predmet} mozeDaDodaje={korisnik.uloga === "ADMIN"} naPromenu={osvezi} />
      )}

      {upravljac && (
        <>
          <ModalniProzor otvoren={izmenaOtvorena} naZatvaranje={() => setIzmenaOtvorena(false)} naslov="Izmena predmeta">
            <FormaPredmeta pocetno={predmet} naSlanje={sacuvaj} naOtkazivanje={() => setIzmenaOtvorena(false)} salje={izmena.salje} greska={izmena.greska} />
          </ModalniProzor>

          <ModalPotvrde
            otvoren={brisanjeOtvoreno}
            naslov="Brisanje predmeta"
            tekstPotvrde="Obrisi predmet"
            naPotvrdu={obrisi}
            naOtkazivanje={() => setBrisanjeOtvoreno(false)}
            salje={brisanje.salje}
          >
            <p>
              Obrisati predmet <strong>{predmet.sifra}</strong> zajedno sa svim zadacima, timovima i metrikama? Ova akcija se ne moze
              ponistiti. Predmet sa ocenjenim timovima se ne moze obrisati.
            </p>
            {brisanje.greska && <div className="mt-3"><PorukaOGresci greska={brisanje.greska} /></div>}
          </ModalPotvrde>
        </>
      )}
    </>
  );
}
