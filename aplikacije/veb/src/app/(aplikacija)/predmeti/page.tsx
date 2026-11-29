"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { FormaPredmeta, type PodaciPredmeta } from "@/komponente/FormaPredmeta";
import { KarticaPredmeta } from "@/komponente/KarticaPredmeta";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { Predmet, Stranica } from "@/tipovi/api";

const PO_STRANICI = 12;

export default function Predmeti() {
  const { korisnik } = useAutentifikacija();
  const router = useRouter();
  const obavesti = useObavestenja();
  const [pretraga, setPretraga] = useState("");
  const [stranica, setStranica] = useState(1);
  const [noviOtvoren, setNoviOtvoren] = useState(false);
  const odlozenaPretraga = useOdlozenaVrednost(pretraga.trim());
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Predmet>>("/api/predmeti", {
    pretraga: odlozenaPretraga,
    stranica,
    poStranici: PO_STRANICI,
  });
  const kreiranje = useAkcija<Predmet>();

  // Nova pretraga pocinje od prve strane.
  useEffect(() => setStranica(1), [odlozenaPretraga]);

  const mozeDaKreira = korisnik?.uloga === "ADMIN" || korisnik?.uloga === "NASTAVNIK";
  const napravi = async (podaciPredmeta: PodaciPredmeta) => {
    const predmet = await kreiranje.izvrsi("POST", "/api/predmeti", podaciPredmeta);
    if (predmet) {
      obavesti("uspeh", `Predmet ${predmet.sifra} je napravljen.`);
      router.push(`/predmeti/${predmet.id}`);
    }
  };

  return (
    <>
      <NaslovStranice
        naslov="Predmeti"
        opis={
          korisnik?.uloga === "STUDENT" ? "Predmeti na koje ste upisani." : korisnik?.uloga === "NASTAVNIK" ? "Predmeti koje predajete." : "Svi predmeti na platformi."
        }
        akcije={mozeDaKreira && <Dugme onClick={() => { kreiranje.ponistiGresku(); setNoviOtvoren(true); }}>Novi predmet</Dugme>}
      />
      <div className="mb-6 max-w-sm">
        <PoljeZaUnos oznaka="Pretraga" type="search" placeholder="Naziv ili sifra predmeta" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
      </div>

      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci &&
        (podaci.stavke.length === 0 ? (
          <PrazanPrikaz naslov={odlozenaPretraga ? "Nijedan predmet ne odgovara pretrazi" : "Nema predmeta"} />
        ) : (
          <>
            <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${ucitava ? "opacity-60" : ""}`}>
              {podaci.stavke.map((p) => (
                <li key={p.id}>
                  <KarticaPredmeta predmet={p} />
                </li>
              ))}
            </ul>
            <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
          </>
        ))}

      <ModalniProzor otvoren={noviOtvoren} naZatvaranje={() => setNoviOtvoren(false)} naslov="Novi predmet">
        <FormaPredmeta naSlanje={napravi} naOtkazivanje={() => setNoviOtvoren(false)} salje={kreiranje.salje} greska={kreiranje.greska} />
      </ModalniProzor>
    </>
  );
}
