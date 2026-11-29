"use client";

import { useState, type FormEvent } from "react";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { Kartica } from "@/komponente/Kartica";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { useAkcija } from "@/hookovi/useAkcija";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { OBRAZAC_GITHUB_IMENA, imaGresaka, type Greske } from "@/pomocno/validacija";
import { naziviUloga } from "@/tipovi/nazivi";
import type { Korisnik } from "@/tipovi/api";

type Polje = "ime" | "prezime" | "githubKorisnickoIme";

export default function Profil() {
  const { korisnik, postaviKorisnika } = useAutentifikacija();
  const obavesti = useObavestenja();
  const { izvrsi, salje, greska } = useAkcija<Korisnik>();
  const [podaci, setPodaci] = useState({
    ime: korisnik?.ime ?? "",
    prezime: korisnik?.prezime ?? "",
    githubKorisnickoIme: korisnik?.githubKorisnickoIme ?? "",
  });
  const [greske, setGreske] = useState<Greske<Polje>>({});
  if (!korisnik) return null;

  const posalji = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    const github = podaci.githubKorisnickoIme.trim();
    const nove: Greske<Polje> = {
      ime: !podaci.ime.trim() ? "Unesite ime." : undefined,
      prezime: !podaci.prezime.trim() ? "Unesite prezime." : undefined,
      githubKorisnickoIme: github && !OBRAZAC_GITHUB_IMENA.test(github) ? "GitHub korisnicko ime nije ispravno." : undefined,
    };
    setGreske(nove);
    if (imaGresaka(nove)) return;

    const izmenjen = await izvrsi("PATCH", "/api/autentifikacija/ja", {
      ime: podaci.ime.trim(),
      prezime: podaci.prezime.trim(),
      githubKorisnickoIme: github || null,
    });
    if (izmenjen) {
      postaviKorisnika(izmenjen);
      obavesti("uspeh", "Profil je sacuvan.");
    }
  };

  // Zauzeto GitHub ime (409) prikazujemo ispod tog polja.
  const greskaGithuba = greska?.kod === "KONFLIKT" ? greska.message : greska?.porukaZaPolje("githubKorisnickoIme");

  return (
    <div className="max-w-2xl">
      <NaslovStranice naslov="Profil" opis="Licni podaci i povezivanje sa GitHub nalogom." />
      <Kartica>
        <dl className="mb-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="mt-0.5 font-medium">{korisnik.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Uloga</dt>
            <dd className="mt-0.5 font-medium">{naziviUloga[korisnik.uloga]}</dd>
          </div>
        </dl>
        <form onSubmit={posalji} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <PoljeZaUnos oznaka="Ime" value={podaci.ime} onChange={(d) => setPodaci({ ...podaci, ime: d.target.value })} greska={greske.ime} obavezno />
            <PoljeZaUnos oznaka="Prezime" value={podaci.prezime} onChange={(d) => setPodaci({ ...podaci, prezime: d.target.value })} greska={greske.prezime} obavezno />
          </div>
          <PoljeZaUnos
            oznaka="GitHub korisnicko ime"
            value={podaci.githubKorisnickoIme}
            onChange={(d) => setPodaci({ ...podaci, githubKorisnickoIme: d.target.value })}
            greska={greske.githubKorisnickoIme ?? greskaGithuba}
            opis="Komitovi, pull zahtevi i tiketi se povezuju sa vama preko ovog imena. Koristite isti email za komitove kao na GitHub nalogu."
          />
          {greska && !greskaGithuba && <GreskaForme poruka={greska.message} />}
          <Dugme type="submit" ucitava={salje}>
            Sacuvaj
          </Dugme>
        </form>
      </Kartica>
    </div>
  );
}
