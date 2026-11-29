"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { FormaZadatka, type PodaciZadatka } from "@/komponente/FormaZadatka";
import { Kartica } from "@/komponente/Kartica";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { Odbrojavanje } from "@/komponente/Odbrojavanje";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { TimoviZadatka } from "@/komponente/zadatak/TimoviZadatka";
import { UredjivacRubrike, type PodaciKriterijuma } from "@/komponente/zadatak/UredjivacRubrike";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { Predmet, Zadatak, ZadatakStudenta } from "@/tipovi/api";

export default function DetaljiZadatka() {
  const { id } = useParams<{ id: string }>();
  const { korisnik } = useAutentifikacija();
  const router = useRouter();
  const obavesti = useObavestenja();
  const { podaci: zadatak, greska, ucitava, osvezi } = usePodaci<Zadatak>(`/api/zadaci/${id}`);
  // Nastavnici predmeta (da bi se znalo ko upravlja zadatkom) i, za studenta, njegov tim na ovom zadatku.
  const { podaci: predmet } = usePodaci<Predmet>(zadatak ? `/api/predmeti/${zadatak.predmetId}` : null);
  const { podaci: mojiZadaci } = usePodaci<ZadatakStudenta[]>(korisnik?.uloga === "STUDENT" ? "/api/autentifikacija/ja/zadaci" : null);
  const izmena = useAkcija<Zadatak>();
  const brisanje = useAkcija();
  const rubrika = useAkcija();
  const [otvoren, setOtvoren] = useState<"izmena" | "brisanje" | "rubrika" | null>(null);

  if (greska) return <PorukaOGresci greska={greska} ponovo={osvezi} />;
  if ((ucitava && !zadatak) || !zadatak || !korisnik) return <Ucitavanje />;

  const upravljac = korisnik.uloga === "ADMIN" || (predmet?.nastavnici.some((n) => n.nastavnik.id === korisnik.id) ?? false);
  const rokIstekao = new Date(zadatak.rok).getTime() <= Date.now();
  const mojTim = mojiZadaci?.find((z) => z.id === zadatak.id)?.tim;
  const ukupnoPoena = zadatak.kriterijumi.reduce((zbir, k) => zbir + k.maksPoena, 0);
  const zatvori = () => setOtvoren(null);

  const sacuvaj = async (podaci: PodaciZadatka) => {
    if (await izmena.izvrsi("PUT", `/api/zadaci/${zadatak.id}`, podaci)) {
      obavesti("uspeh", "Zadatak je izmenjen.");
      zatvori();
      osvezi();
    }
  };
  const obrisi = async () => {
    if (await brisanje.izvrsi("DELETE", `/api/zadaci/${zadatak.id}`)) {
      obavesti("uspeh", "Zadatak je obrisan.");
      router.replace(`/predmeti/${zadatak.predmetId}`);
    }
  };
  const sacuvajRubriku = async (kriterijumi: PodaciKriterijuma[]) => {
    if (await rubrika.izvrsi("PUT", `/api/zadaci/${zadatak.id}/kriterijumi`, { kriterijumi })) {
      obavesti("uspeh", "Rubrika je sacuvana.");
      zatvori();
      osvezi();
    }
  };

  return (
    <>
      <NaslovStranice
        iznad={
          zadatak.predmet && (
            <Link href={`/predmeti/${zadatak.predmet.id}`} className="hover:underline">
              {zadatak.predmet.sifra} · {zadatak.predmet.naziv}
            </Link>
          )
        }
        naslov={zadatak.naslov}
        opis={`Tim do ${zadatak.maksVelicinaTima} clana · ${zadatak._count.timovi} timova`}
        akcije={
          upravljac && (
            <>
              <Dugme varijanta="sekundarno" onClick={() => { izmena.ponistiGresku(); setOtvoren("izmena"); }}>Izmeni</Dugme>
              <Dugme varijanta="opasno" onClick={() => { brisanje.ponistiGresku(); setOtvoren("brisanje"); }}>Obrisi</Dugme>
            </>
          )
        }
      />

      <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto]">
        <Kartica naslov="Opis zadatka">
          <p className="text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{zadatak.opis}</p>
        </Kartica>
        <Odbrojavanje rok={zadatak.rok} />
      </div>

      {korisnik.uloga === "STUDENT" && mojiZadaci && (
        <div className="mb-8">
          {mojTim ? (
            <Kartica
              naslov={`Vas tim: ${mojTim.naziv}`}
              opis={`Clanova ${mojTim.brojClanova}/${zadatak.maksVelicinaTima}`}
              akcije={<Dugme href={`/timovi/${mojTim.id}`}>Otvori tim</Dugme>}
            />
          ) : rokIstekao ? (
            <PrazanPrikaz naslov="Nemate tim za ovaj zadatak" opis="Rok je istekao, pa se novi timovi vise ne mogu praviti." />
          ) : (
            <PrazanPrikaz
              naslov="Jos nemate tim za ovaj zadatak"
              opis="Napravite tim i izaberite saigrace medju upisanim studentima."
              akcija={<Dugme href={`/zadaci/${zadatak.id}/novi-tim`}>Napravi tim</Dugme>}
            />
          )}
        </div>
      )}

      <section aria-labelledby="rubrika" className="mb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="rubrika" className="text-lg font-semibold">
            Rubrika za ocenjivanje {zadatak.kriterijumi.length > 0 && <span className="text-slate-500">({ukupnoPoena} poena)</span>}
          </h2>
          {upravljac && (
            <Dugme varijanta="sekundarno" velicina="malo" onClick={() => { rubrika.ponistiGresku(); setOtvoren("rubrika"); }}>
              {zadatak.kriterijumi.length ? "Uredi rubriku" : "Dodaj rubriku"}
            </Dugme>
          )}
        </div>
        {zadatak.kriterijumi.length === 0 ? (
          <PrazanPrikaz naslov="Rubrika jos nije zadata" opis={upravljac ? "Bez rubrike timovi ne mogu biti ocenjeni." : undefined} />
        ) : (
          <ol className="grid gap-3 sm:grid-cols-2">
            {zadatak.kriterijumi.map((k, i) => (
              <li key={k.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="font-medium">
                    {i + 1}. {k.naziv}
                  </p>
                  {k.opis && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{k.opis}</p>}
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700 tabular-nums dark:bg-indigo-950 dark:text-indigo-300">
                  {k.maksPoena} p.
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="timovi">
        <h2 id="timovi" className="mb-3 text-lg font-semibold">
          Timovi
        </h2>
        <TimoviZadatka zadatakId={zadatak.id} upravljac={upravljac} maksVelicinaTima={zadatak.maksVelicinaTima} maksPoena={ukupnoPoena} />
      </section>

      {upravljac && (
        <>
          <ModalniProzor otvoren={otvoren === "izmena"} naZatvaranje={zatvori} naslov="Izmena zadatka">
            <FormaZadatka pocetno={zadatak} naSlanje={sacuvaj} naOtkazivanje={zatvori} salje={izmena.salje} greska={izmena.greska} />
          </ModalniProzor>
          <ModalniProzor otvoren={otvoren === "rubrika"} naZatvaranje={zatvori} naslov="Rubrika za ocenjivanje">
            <UredjivacRubrike pocetno={zadatak.kriterijumi} naSlanje={sacuvajRubriku} naOtkazivanje={zatvori} salje={rubrika.salje} greska={rubrika.greska} />
          </ModalniProzor>
          <ModalPotvrde
            otvoren={otvoren === "brisanje"}
            naslov="Brisanje zadatka"
            tekstPotvrde="Obrisi zadatak"
            naPotvrdu={obrisi}
            naOtkazivanje={zatvori}
            salje={brisanje.salje}
          >
            <p>
              Obrisati zadatak <strong>{zadatak.naslov}</strong> zajedno sa timovima, repozitorijumima i metrikama? Zadatak sa ocenjenim
              timovima se ne moze obrisati.
            </p>
            {brisanje.greska && <div className="mt-3"><PorukaOGresci greska={brisanje.greska} /></div>}
          </ModalPotvrde>
        </>
      )}
    </>
  );
}
