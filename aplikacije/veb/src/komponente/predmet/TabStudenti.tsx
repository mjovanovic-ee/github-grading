"use client";

import { useEffect, useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatum } from "@/pomocno/datum";
import type { Korisnik, Stranica, Upis } from "@/tipovi/api";
import { PretragaKorisnika } from "./PretragaKorisnika";

export function TabStudenti({ predmetId, naPromenu }: { predmetId: number; naPromenu: () => void }) {
  const obavesti = useObavestenja();
  const [pretraga, setPretraga] = useState("");
  const [stranica, setStranica] = useState(1);
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const putanja = `/api/predmeti/${predmetId}/studenti`;
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Upis>>(putanja, { pretraga: odlozena, stranica, poStranici: 20 });
  const akcija = useAkcija();
  const [upisOtvoren, setUpisOtvoren] = useState(false);
  const [upisuje, setUpisuje] = useState<number | null>(null);
  const [zaIspis, setZaIspis] = useState<Upis | null>(null);

  useEffect(() => setStranica(1), [odlozena]);

  const upisi = async (student: Korisnik) => {
    setUpisuje(student.id);
    const rezultat = await akcija.izvrsi("POST", putanja, { studentId: student.id });
    setUpisuje(null);
    if (rezultat) {
      obavesti("uspeh", `${student.ime} ${student.prezime} je upisan/a na predmet.`);
      osvezi();
      naPromenu();
    }
  };

  const ispisi = async () => {
    if (!zaIspis) return;
    const rezultat = await akcija.izvrsi("DELETE", `${putanja}/${zaIspis.student.id}`);
    if (rezultat) {
      obavesti("uspeh", "Student je ispisan sa predmeta.");
      setZaIspis(null);
      osvezi();
      naPromenu();
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-sm">
          <PoljeZaUnos oznaka="Pretraga studenata" type="search" placeholder="Ime, prezime ili email" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
        </div>
        <Dugme onClick={() => { akcija.ponistiGresku(); setUpisOtvoren(true); }}>Upisi studenta</Dugme>
      </div>
      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci && (
        <>
          <Tabela
            kolone={[
              { kljuc: "ime", naslov: "Student", prikaz: (u) => `${u.student.ime} ${u.student.prezime}` },
              { kljuc: "email", naslov: "Email", prikaz: (u) => u.student.email },
              {
                kljuc: "github",
                naslov: "GitHub",
                prikaz: (u) => u.student.githubKorisnickoIme ?? <span className="text-amber-700 dark:text-amber-400">nije uneto</span>,
              },
              { kljuc: "datum", naslov: "Upisan", prikaz: (u) => formatirajDatum(u.datumUpisa) },
              {
                kljuc: "akcija",
                naslov: "",
                poravnanje: "desno",
                prikaz: (u) => (
                  <Dugme velicina="malo" varijanta="tiho" onClick={() => { akcija.ponistiGresku(); setZaIspis(u); }}>
                    Ispisi
                  </Dugme>
                ),
              },
            ]}
            redovi={podaci.stavke}
            kljucReda={(u) => u.student.id}
            porukaKadaJePrazno={odlozena ? "Nijedan student ne odgovara pretrazi." : "Na predmet jos nije upisan nijedan student."}
          />
          <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
        </>
      )}

      <ModalniProzor otvoren={upisOtvoren} naZatvaranje={() => setUpisOtvoren(false)} naslov="Upis studenta na predmet">
        {akcija.greska && <div className="mb-3"><PorukaOGresci greska={akcija.greska} /></div>}
        <PretragaKorisnika
          uloga="STUDENT"
          iskljuci={podaci?.stavke.map((u) => u.student.id) ?? []}
          tekstDugmeta="Upisi"
          naIzbor={upisi}
          zauzet={upisuje}
        />
      </ModalniProzor>

      <ModalPotvrde
        otvoren={zaIspis !== null}
        naslov="Ispis studenta"
        tekstPotvrde="Ispisi"
        naPotvrdu={ispisi}
        naOtkazivanje={() => setZaIspis(null)}
        salje={akcija.salje}
      >
        <p>
          Ispisati {zaIspis?.student.ime} {zaIspis?.student.prezime} sa predmeta? Student koji je clan tima mora prvo biti uklonjen iz tima.
        </p>
        {akcija.greska && <div className="mt-3"><PorukaOGresci greska={akcija.greska} /></div>}
      </ModalPotvrde>
    </>
  );
}
