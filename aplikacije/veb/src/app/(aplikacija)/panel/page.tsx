"use client";

import Link from "next/link";
import { Dugme } from "@/komponente/Dugme";
import { Kartica } from "@/komponente/Kartica";
import { KarticaPredmeta } from "@/komponente/KarticaPredmeta";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { formatirajDatum, formatirajDatumIVreme, relativnoVreme } from "@/pomocno/datum";
import type { Korisnik, PrijavaRepozitorijuma, Predmet, Stranica, ZadatakStudenta } from "@/tipovi/api";

export default function Panel() {
  const { korisnik } = useAutentifikacija();
  if (!korisnik) return null;
  return korisnik.uloga === "STUDENT" ? <PanelStudenta korisnik={korisnik} /> : <PanelNastavnika korisnik={korisnik} />;
}

function Rok({ rok }: { rok: string }) {
  const istekao = new Date(rok).getTime() <= Date.now();
  return (
    <span className={istekao ? "text-red-600 dark:text-red-400" : ""} title={formatirajDatumIVreme(rok)}>
      Rok {formatirajDatum(rok)} ({relativnoVreme(rok)})
    </span>
  );
}

function PanelStudenta({ korisnik }: { korisnik: Korisnik }) {
  const { podaci: zadaci, greska, ucitava, osvezi } = usePodaci<ZadatakStudenta[]>("/api/autentifikacija/ja/zadaci");
  const saTimom = zadaci?.filter((z) => z.tim) ?? [];
  const bezTima = zadaci?.filter((z) => !z.tim) ?? [];

  return (
    <>
      <NaslovStranice naslov={`Zdravo, ${korisnik.ime}`} opis="Vasi timovi, rokovi i zadaci za koje jos nemate tim." />

      {!korisnik.githubKorisnickoIme && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            Niste uneli GitHub korisnicko ime. Bez njega se vasi komitovi, pull zahtevi i tiketi ne racunaju u doprinos tima.
          </span>
          <Dugme href="/profil" velicina="malo" varijanta="sekundarno">
            Dopuni profil
          </Dugme>
        </div>
      )}

      {ucitava && !zadaci && <Ucitavanje />}
      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}

      {zadaci && (
        <div className="space-y-8">
          <section aria-labelledby="moji-timovi">
            <h2 id="moji-timovi" className="mb-3 text-lg font-semibold">
              Moji timovi
            </h2>
            {saTimom.length === 0 ? (
              <PrazanPrikaz naslov="Jos niste clan nijednog tima" opis="Napravite tim za neki od zadataka ispod." />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {saTimom.map((z) => (
                  <li key={z.id}>
                    <Link href={`/timovi/${z.tim!.id}`} className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-indigo-500">
                      <Kartica className="h-full transition-colors hover:border-indigo-300 dark:hover:border-indigo-700">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {z.predmet.sifra} · {z.predmet.naziv}
                        </p>
                        <h3 className="mt-1 font-semibold">{z.tim!.naziv}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{z.naslov}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                          <Rok rok={z.rok} />
                          <span>
                            Clanova {z.tim!.brojClanova}/{z.maksVelicinaTima}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {z.tim!.repozitorijum ? (
                            <OznakaStatusa status={z.tim!.repozitorijum.statusPrijave} tekst={`Prijava: ${statusTekst(z.tim!.repozitorijum.statusPrijave)}`} />
                          ) : (
                            <OznakaStatusa status="NA_CEKANJU" tekst="Repozitorijum nije prijavljen" />
                          )}
                          {z.tim!.ocena && (
                            <OznakaStatusa status="OBJAVLJENA" tekst={`Ocena: ${z.tim!.ocena.ukupnoPoena}/${z.maksPoena}`} />
                          )}
                        </div>
                      </Kartica>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="bez-tima">
            <h2 id="bez-tima" className="mb-3 text-lg font-semibold">
              Zadaci bez tima
            </h2>
            {bezTima.length === 0 ? (
              <PrazanPrikaz naslov="Za sve zadatke imate tim" />
            ) : (
              <Tabela
                kolone={[
                  { kljuc: "zadatak", naslov: "Zadatak", prikaz: (z) => <Link href={`/zadaci/${z.id}`} className="font-medium hover:underline">{z.naslov}</Link> },
                  { kljuc: "predmet", naslov: "Predmet", prikaz: (z) => `${z.predmet.sifra} · ${z.predmet.naziv}` },
                  { kljuc: "rok", naslov: "Rok", prikaz: (z) => <Rok rok={z.rok} /> },
                  {
                    kljuc: "akcija",
                    naslov: "",
                    poravnanje: "desno",
                    prikaz: (z) =>
                      new Date(z.rok).getTime() > Date.now() ? (
                        <Dugme href={`/zadaci/${z.id}/novi-tim`} velicina="malo">
                          Napravi tim
                        </Dugme>
                      ) : (
                        <span className="text-xs text-slate-500">Rok je istekao</span>
                      ),
                  },
                ]}
                redovi={bezTima}
                kljucReda={(z) => z.id}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}

const statusTekst = (status: string) => ({ NA_CEKANJU: "na cekanju", ODOBRENA: "odobrena", ODBIJENA: "odbijena" })[status] ?? status;

function PanelNastavnika({ korisnik }: { korisnik: Korisnik }) {
  const jeAdmin = korisnik.uloga === "ADMIN";
  const prijave = usePodaci<Stranica<PrijavaRepozitorijuma>>("/api/prijave", { statusPrijave: "NA_CEKANJU", poStranici: 10 });
  const predmeti = usePodaci<Stranica<Predmet>>("/api/predmeti", { poStranici: 6 });
  const korisnici = usePodaci<Stranica<Korisnik>>(jeAdmin ? "/api/korisnici" : null, { poStranici: 1 });

  return (
    <>
      <NaslovStranice
        naslov={`Zdravo, ${korisnik.ime}`}
        opis={jeAdmin ? "Pregled sistema i prijava koje cekaju." : "Prijave repozitorijuma koje cekaju pregled i vasi predmeti."}
        akcije={<Dugme href="/predmeti">Svi predmeti</Dugme>}
      />

      {jeAdmin && (
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Broj naziv="Korisnika" vrednost={korisnici.podaci?.ukupno} href="/admin/korisnici" />
          <Broj naziv="Predmeta" vrednost={predmeti.podaci?.ukupno} href="/predmeti" />
          <Broj naziv="Prijava na cekanju" vrednost={prijave.podaci?.ukupno} />
        </div>
      )}

      <div className="space-y-8">
        <section aria-labelledby="prijave">
          <h2 id="prijave" className="mb-3 text-lg font-semibold">
            Prijave na cekanju {prijave.podaci && <span className="text-slate-500">({prijave.podaci.ukupno})</span>}
          </h2>
          {prijave.greska && <PorukaOGresci greska={prijave.greska} ponovo={prijave.osvezi} />}
          {prijave.ucitava && !prijave.podaci && <Ucitavanje />}
          {prijave.podaci &&
            (prijave.podaci.stavke.length === 0 ? (
              <PrazanPrikaz naslov="Nema prijava koje cekaju pregled" />
            ) : (
              <Tabela
                kolone={[
                  { kljuc: "tim", naslov: "Tim", prikaz: (p) => <Link href={`/timovi/${p.tim.id}`} className="font-medium hover:underline">{p.tim.naziv}</Link> },
                  { kljuc: "zadatak", naslov: "Zadatak", prikaz: (p) => p.tim.zadatak.naslov },
                  { kljuc: "predmet", naslov: "Predmet", prikaz: (p) => p.tim.zadatak.predmet.sifra },
                  {
                    kljuc: "repozitorijum",
                    naslov: "Repozitorijum",
                    prikaz: (p) => (
                      <a href={p.adresa} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">
                        {p.vlasnik}/{p.naziv}
                      </a>
                    ),
                  },
                  {
                    kljuc: "datum",
                    naslov: "Prijavljeno",
                    prikaz: (p) => (
                      <span className="flex items-center gap-2">
                        {formatirajDatum(p.datumPrijave)}
                        {p.kasni && <OznakaStatusa status="ODBIJENA" tekst="Kasni" />}
                      </span>
                    ),
                  },
                ]}
                redovi={prijave.podaci.stavke}
                kljucReda={(p) => p.id}
              />
            ))}
        </section>

        <section aria-labelledby="predmeti">
          <h2 id="predmeti" className="mb-3 text-lg font-semibold">
            {jeAdmin ? "Predmeti" : "Moji predmeti"}
          </h2>
          {predmeti.greska && <PorukaOGresci greska={predmeti.greska} ponovo={predmeti.osvezi} />}
          {predmeti.ucitava && !predmeti.podaci && <Ucitavanje />}
          {predmeti.podaci &&
            (predmeti.podaci.stavke.length === 0 ? (
              <PrazanPrikaz naslov="Jos nemate predmete" akcija={<Dugme href="/predmeti">Napravi predmet</Dugme>} />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {predmeti.podaci.stavke.map((p) => (
                  <li key={p.id}>
                    <KarticaPredmeta predmet={p} />
                  </li>
                ))}
              </ul>
            ))}
        </section>
      </div>
    </>
  );
}

function Broj({ naziv, vrednost, href }: { naziv: string; vrednost?: number; href?: string }) {
  const sadrzaj = (
    <Kartica className="h-full">
      <p className="text-sm text-slate-500 dark:text-slate-400">{naziv}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{vrednost ?? "–"}</p>
    </Kartica>
  );
  return href ? (
    <Link href={href} className="block rounded-xl hover:opacity-90 focus-visible:outline-2 focus-visible:outline-indigo-500">
      {sadrzaj}
    </Link>
  ) : (
    sadrzaj
  );
}
