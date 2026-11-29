"use client";

import { useEffect, useState } from "react";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaIzbor } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Tabela, type Kolona } from "@/komponente/Tabela";
import { Tabovi } from "@/komponente/Tabovi";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { usePodaci } from "@/hookovi/usePodaci";
import { formatirajDatumIVreme } from "@/pomocno/datum";
import type { Autor, Komit, OsnovniKorisnik, PullZahtev, Stranica, Tiket } from "@/tipovi/api";

type Vrsta = "komitovi" | "pull-zahtevi" | "tiketi";
type Svojstva = { repozitorijumId: number; adresa: string; clanovi: OsnovniKorisnik[] };

const prikazAutora = (autor: Autor, githubIme: string | null) =>
  autor ? `${autor.ime} ${autor.prezime}` : <span className="text-slate-500">{githubIme ? `@${githubIme}` : "nepoznat autor"}</span>;

// Komitovi, pull zahtevi i tiketi povuceni sa GitHub-a, sa filterom po clanu i linkovima na GitHub.
export function TabAktivnost({ repozitorijumId, adresa, clanovi }: Svojstva) {
  const [vrsta, setVrsta] = useState<Vrsta>("komitovi");
  const [autorId, setAutorId] = useState("");
  const [stranica, setStranica] = useState(1);
  useEffect(() => setStranica(1), [vrsta, autorId]);
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Komit | PullZahtev | Tiket>>(`/api/repozitorijumi/${repozitorijumId}/${vrsta}`, {
    autorId: autorId || undefined,
    stranica,
    poStranici: 20,
  });

  const koloneKomita: Kolona<Komit>[] = [
    {
      kljuc: "hash",
      naslov: "Komit",
      prikaz: (k) => (
        <a href={`${adresa}/commit/${k.hash}`} target="_blank" rel="noreferrer" className="font-mono text-xs text-indigo-600 hover:underline dark:text-indigo-400">
          {k.hash.slice(0, 7)}
        </a>
      ),
    },
    { kljuc: "poruka", naslov: "Poruka", prikaz: (k) => <span className="line-clamp-1" title={k.poruka}>{k.poruka.split("\n")[0]}</span> },
    { kljuc: "autor", naslov: "Autor", prikaz: (k) => prikazAutora(k.autor, k.autorGithubIme) },
    {
      kljuc: "linije",
      naslov: "Linije",
      poravnanje: "desno",
      prikaz: (k) => (
        <span className="text-xs">
          <span className="text-emerald-700 dark:text-emerald-400">+{k.dodateLinije}</span> <span className="text-red-700 dark:text-red-400">−{k.obrisaneLinije}</span>
        </span>
      ),
    },
    { kljuc: "vreme", naslov: "Vreme", prikaz: (k) => formatirajDatumIVreme(k.vremeKomita) },
  ];
  const kolonePr: Kolona<PullZahtev>[] = [
    { kljuc: "broj", naslov: "#", prikaz: (p) => <a href={`${adresa}/pull/${p.broj}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">#{p.broj}</a> },
    { kljuc: "naslov", naslov: "Naslov", prikaz: (p) => p.naslov },
    { kljuc: "autor", naslov: "Autor", prikaz: (p) => prikazAutora(p.autor, p.autorGithubIme) },
    { kljuc: "stanje", naslov: "Stanje", prikaz: (p) => <OznakaStatusa status={p.stanje} /> },
    { kljuc: "datum", naslov: "Otvoren", prikaz: (p) => formatirajDatumIVreme(p.datumOtvaranja) },
  ];
  const koloneTiketa: Kolona<Tiket>[] = [
    { kljuc: "broj", naslov: "#", prikaz: (t) => <a href={`${adresa}/issues/${t.broj}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">#{t.broj}</a> },
    { kljuc: "naslov", naslov: "Naslov", prikaz: (t) => t.naslov },
    { kljuc: "autor", naslov: "Autor", prikaz: (t) => prikazAutora(t.autor, t.autorGithubIme) },
    { kljuc: "stanje", naslov: "Stanje", prikaz: (t) => <OznakaStatusa status={t.stanje} /> },
    { kljuc: "datum", naslov: "Otvoren", prikaz: (t) => formatirajDatumIVreme(t.datumOtvaranja) },
  ];

  const prazno = autorId ? "Izabrani clan nema zapise ove vrste." : "Nema zapisa. Pokrenite sinhronizaciju ako jos niste.";
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Tabovi
          stavke={[
            { kljuc: "komitovi", naziv: "Komitovi" },
            { kljuc: "pull-zahtevi", naziv: "Pull zahtevi" },
            { kljuc: "tiketi", naziv: "Tiketi" },
          ]}
          aktivan={vrsta}
          naPromenu={setVrsta}
        />
        <div className="mb-6 w-56">
          <PoljeZaIzbor
            oznaka="Clan"
            value={autorId}
            onChange={(d) => setAutorId(d.target.value)}
            opcije={[{ vrednost: "", naziv: "Svi autori" }, ...clanovi.map((c) => ({ vrednost: String(c.id), naziv: `${c.ime} ${c.prezime}` }))]}
          />
        </div>
      </div>
      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci && (
        <div className={ucitava ? "opacity-60" : ""}>
          {vrsta === "komitovi" && <Tabela kolone={koloneKomita} redovi={podaci.stavke as Komit[]} kljucReda={(k) => k.id} porukaKadaJePrazno={prazno} />}
          {vrsta === "pull-zahtevi" && <Tabela kolone={kolonePr} redovi={podaci.stavke as PullZahtev[]} kljucReda={(p) => p.id} porukaKadaJePrazno={prazno} />}
          {vrsta === "tiketi" && <Tabela kolone={koloneTiketa} redovi={podaci.stavke as Tiket[]} kljucReda={(t) => t.id} porukaKadaJePrazno={prazno} />}
          <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
        </div>
      )}
    </>
  );
}
