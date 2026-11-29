"use client";

import { useEffect, useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaIzbor, PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatum } from "@/pomocno/datum";
import { naziviUloga } from "@/tipovi/nazivi";
import type { Korisnik, Stranica, Uloga } from "@/tipovi/api";

const ULOGE: Uloga[] = ["ADMIN", "NASTAVNIK", "STUDENT"];

type Izmena = { korisnik: Korisnik; uloga?: Uloga; aktivan?: boolean };

export default function AdminKorisnici() {
  const { korisnik: admin } = useAutentifikacija();
  const obavesti = useObavestenja();
  const [pretraga, setPretraga] = useState("");
  const [uloga, setUloga] = useState("");
  const [stranica, setStranica] = useState(1);
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Korisnik>>("/api/korisnici", {
    pretraga: odlozena,
    uloga: uloga || undefined,
    stranica,
    poStranici: 20,
  });
  const akcija = useAkcija<Korisnik>();
  const [izmena, setIzmena] = useState<Izmena | null>(null);

  useEffect(() => setStranica(1), [odlozena, uloga]);

  const potvrdi = async () => {
    if (!izmena) return;
    const { korisnik, ...telo } = izmena;
    if (await akcija.izvrsi("PATCH", `/api/korisnici/${korisnik.id}`, telo)) {
      const ime = `${korisnik.ime} ${korisnik.prezime}`;
      obavesti(
        "uspeh",
        telo.uloga ? `${ime} sada ima ulogu: ${naziviUloga[telo.uloga]}.` : telo.aktivan ? `Nalog ${ime} je aktiviran.` : `Nalog ${ime} je deaktiviran.`,
      );
      setIzmena(null);
      osvezi();
    }
  };

  return (
    <>
      <NaslovStranice naslov="Korisnici" opis="Promena uloga i deaktivacija naloga. Deaktiviran korisnik se odmah odjavljuje i ne moze da se prijavi." />
      <div className="mb-6 grid max-w-2xl gap-4 sm:grid-cols-[1fr_12rem]">
        <PoljeZaUnos oznaka="Pretraga" type="search" placeholder="Ime, prezime ili email" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
        <PoljeZaIzbor
          oznaka="Uloga"
          value={uloga}
          onChange={(d) => setUloga(d.target.value)}
          opcije={[{ vrednost: "", naziv: "Sve uloge" }, ...ULOGE.map((u) => ({ vrednost: u, naziv: naziviUloga[u] }))]}
        />
      </div>

      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci && (
        <div className={ucitava ? "opacity-60" : ""}>
          <Tabela
            kolone={[
              {
                kljuc: "ime",
                naslov: "Korisnik",
                prikaz: (k) => (
                  <span>
                    <span className="font-medium">
                      {k.ime} {k.prezime}
                    </span>
                    {k.id === admin?.id && <span className="ml-1 text-xs text-slate-500">(vi)</span>}
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{k.email}</span>
                  </span>
                ),
              },
              { kljuc: "github", naslov: "GitHub", prikaz: (k) => k.githubKorisnickoIme ?? <span className="text-slate-400">–</span> },
              {
                kljuc: "uloga",
                naslov: "Uloga",
                prikaz: (k) =>
                  k.id === admin?.id ? (
                    naziviUloga[k.uloga]
                  ) : (
                    <select
                      aria-label={`Uloga korisnika ${k.ime} ${k.prezime}`}
                      value={k.uloga}
                      onChange={(d) => { akcija.ponistiGresku(); setIzmena({ korisnik: k, uloga: d.target.value as Uloga }); }}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      {ULOGE.map((u) => (
                        <option key={u} value={u}>
                          {naziviUloga[u]}
                        </option>
                      ))}
                    </select>
                  ),
              },
              {
                kljuc: "status",
                naslov: "Status",
                prikaz: (k) => <OznakaStatusa status={k.aktivan ? "ODOBRENA" : "ODBIJENA"} tekst={k.aktivan ? "Aktivan" : "Deaktiviran"} />,
              },
              { kljuc: "datum", naslov: "Registrovan", prikaz: (k) => formatirajDatum(k.datumKreiranja) },
              {
                kljuc: "akcija",
                naslov: "",
                poravnanje: "desno",
                prikaz: (k) =>
                  k.id === admin?.id ? (
                    <span className="text-xs text-slate-500" title="Sopstveni nalog se ne moze menjati">
                      vas nalog
                    </span>
                  ) : (
                    <Dugme
                      velicina="malo"
                      varijanta={k.aktivan ? "tiho" : "sekundarno"}
                      onClick={() => { akcija.ponistiGresku(); setIzmena({ korisnik: k, aktivan: !k.aktivan }); }}
                    >
                      {k.aktivan ? "Deaktiviraj" : "Aktiviraj"}
                    </Dugme>
                  ),
              },
            ]}
            redovi={podaci.stavke}
            kljucReda={(k) => k.id}
            porukaKadaJePrazno="Nijedan korisnik ne odgovara pretrazi."
          />
          <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
        </div>
      )}

      <ModalPotvrde
        otvoren={izmena !== null}
        naslov={izmena?.uloga ? "Promena uloge" : izmena?.aktivan ? "Aktivacija naloga" : "Deaktivacija naloga"}
        tekstPotvrde={izmena?.uloga ? "Promeni ulogu" : izmena?.aktivan ? "Aktiviraj" : "Deaktiviraj"}
        naPotvrdu={potvrdi}
        naOtkazivanje={() => setIzmena(null)}
        salje={akcija.salje}
      >
        {izmena && (
          <p>
            {izmena.uloga
              ? `Promeniti ulogu korisnika ${izmena.korisnik.ime} ${izmena.korisnik.prezime} iz "${naziviUloga[izmena.korisnik.uloga]}" u "${naziviUloga[izmena.uloga]}"? Pristup predmetima i akcijama se odmah menja.`
              : izmena.aktivan
                ? `Aktivirati nalog ${izmena.korisnik.email}? Korisnik ce ponovo moci da se prijavi.`
                : `Deaktivirati nalog ${izmena.korisnik.email}? Korisnik ce biti odmah odjavljen i nece moci da se prijavi dok se nalog ponovo ne aktivira.`}
          </p>
        )}
        {akcija.greska && <div className="mt-3"><PorukaOGresci greska={akcija.greska} /></div>}
      </ModalPotvrde>
    </>
  );
}
