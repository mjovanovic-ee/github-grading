"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { Kartica } from "@/komponente/Kartica";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { OsnovniKorisnik, Stranica, Tim, Zadatak, ZadatakStudenta } from "@/tipovi/api";

const punoIme = (k: OsnovniKorisnik) => `${k.ime} ${k.prezime}`;

export default function NoviTim() {
  const { id } = useParams<{ id: string }>();
  const { korisnik } = useAutentifikacija();
  const router = useRouter();
  const obavesti = useObavestenja();
  const { podaci: zadatak, greska: greskaZadatka } = usePodaci<Zadatak>(`/api/zadaci/${id}`);
  const { podaci: mojiZadaci } = usePodaci<ZadatakStudenta[]>(korisnik?.uloga === "STUDENT" ? "/api/autentifikacija/ja/zadaci" : null);

  const [naziv, setNaziv] = useState("");
  const [greskaNaziva, setGreskaNaziva] = useState<string>();
  const [saigraci, setSaigraci] = useState<OsnovniKorisnik[]>([]);
  const [pretraga, setPretraga] = useState("");
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const slobodni = usePodaci<Stranica<OsnovniKorisnik>>(`/api/zadaci/${id}/slobodni-studenti`, { pretraga: odlozena, poStranici: 10 });
  const kreiranje = useAkcija<Tim>();

  if (greskaZadatka) return <PorukaOGresci greska={greskaZadatka} />;
  if (!zadatak || !korisnik || (korisnik.uloga === "STUDENT" && !mojiZadaci)) return <Ucitavanje />;

  const nazad = (
    <Link href={`/zadaci/${zadatak.id}`} className="hover:underline">
      ← {zadatak.naslov}
    </Link>
  );
  const postojeciTim = mojiZadaci?.find((z) => z.id === zadatak.id)?.tim;
  const razlogZabrane =
    korisnik.uloga !== "STUDENT"
      ? "Timove prave studenti."
      : postojeciTim
        ? `Vec ste clan tima "${postojeciTim.naziv}" na ovom zadatku.`
        : new Date(zadatak.rok).getTime() <= Date.now()
          ? "Rok zadatka je istekao, pa se novi timovi vise ne mogu praviti."
          : null;
  if (razlogZabrane) {
    return (
      <>
        <NaslovStranice iznad={nazad} naslov="Novi tim" />
        <PrazanPrikaz
          naslov="Tim se ne moze napraviti"
          opis={razlogZabrane}
          akcija={postojeciTim && <Dugme href={`/timovi/${postojeciTim.id}`}>Otvori svoj tim</Dugme>}
        />
      </>
    );
  }

  // Autor se racuna kao clan tima, pa je mesta za saigrace jedno manje od najvece velicine.
  const brojClanova = 1 + saigraci.length;
  const popunjen = brojClanova >= zadatak.maksVelicinaTima;
  const izabrani = new Set(saigraci.map((s) => s.id));
  const ponuda = slobodni.podaci?.stavke.filter((s) => s.id !== korisnik.id && !izabrani.has(s.id)) ?? [];

  const posalji = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    if (!naziv.trim()) {
      setGreskaNaziva("Unesite naziv tima.");
      return;
    }
    setGreskaNaziva(undefined);
    const tim = await kreiranje.izvrsi("POST", `/api/zadaci/${zadatak.id}/timovi`, {
      naziv: naziv.trim(),
      clanovi: saigraci.map((s) => s.id),
    });
    if (tim) {
      obavesti("uspeh", `Tim "${tim.naziv}" je napravljen.`);
      router.replace(`/timovi/${tim.id}`);
    } else {
      // Neko od izabranih je u medjuvremenu mozda usao u drugi tim.
      slobodni.osvezi();
    }
  };

  return (
    <>
      <NaslovStranice iznad={nazad} naslov="Novi tim" opis="Vi postajete autor tima. Saigrace birate medju upisanim studentima koji jos nemaju tim." />
      <form onSubmit={posalji} noValidate className="grid gap-6 lg:grid-cols-2">
        <Kartica naslov="Tim">
          <div className="space-y-5">
            <PoljeZaUnos
              oznaka="Naziv tima"
              value={naziv}
              onChange={(d) => setNaziv(d.target.value)}
              greska={greskaNaziva ?? (kreiranje.greska?.message.includes("nazivom") ? kreiranje.greska.message : undefined)}
              maxLength={100}
              obavezno
              autoFocus
            />
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">Clanovi</span>
                <span
                  aria-live="polite"
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                    popunjen ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {brojClanova}/{zadatak.maksVelicinaTima} clanova
                </span>
              </div>
              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                <li className="flex items-center justify-between px-3 py-2 text-sm">
                  <span>
                    {punoIme(korisnik)} <span className="text-slate-500">(vi, autor)</span>
                  </span>
                </li>
                {saigraci.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="min-w-0 truncate">
                      {punoIme(s)} <span className="text-slate-500">{s.email}</span>
                    </span>
                    <Dugme velicina="malo" varijanta="tiho" onClick={() => setSaigraci((lista) => lista.filter((x) => x.id !== s.id))} aria-label={`Ukloni ${punoIme(s)}`}>
                      Ukloni
                    </Dugme>
                  </li>
                ))}
              </ul>
              {popunjen && <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">Tim je popunjen (najvise {zadatak.maksVelicinaTima} clana).</p>}
            </div>
            {kreiranje.greska && !kreiranje.greska.message.includes("nazivom") && <GreskaForme poruka={kreiranje.greska.message} />}
            <Dugme type="submit" ucitava={kreiranje.salje} className="w-full">
              Napravi tim
            </Dugme>
          </div>
        </Kartica>

        <Kartica naslov="Izbor saigraca" opis="Upisani studenti koji jos nemaju tim na ovom zadatku.">
          <div className="space-y-3">
            <PoljeZaUnos oznaka="Pretraga" type="search" placeholder="Ime, prezime ili email" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
            {slobodni.greska && <PorukaOGresci greska={slobodni.greska} ponovo={slobodni.osvezi} />}
            {slobodni.ucitava && !slobodni.podaci && <Ucitavanje />}
            {slobodni.podaci && (
              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {ponuda.length === 0 ? (
                  <li className="px-3 py-6 text-center text-sm text-slate-500">
                    {odlozena ? "Nema slobodnih studenata za ovu pretragu." : "Nema drugih slobodnih studenata."}
                  </li>
                ) : (
                  ponuda.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{punoIme(s)}</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {s.email}
                          {!s.githubKorisnickoIme && " · nema GitHub ime"}
                        </p>
                      </div>
                      <Dugme velicina="malo" varijanta="sekundarno" disabled={popunjen} onClick={() => setSaigraci((lista) => [...lista, s])}>
                        Dodaj
                      </Dugme>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        </Kartica>
      </form>
    </>
  );
}
