"use client";

import { useState, type FormEvent } from "react";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { Kartica } from "@/komponente/Kartica";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { PoljeZaTekst, PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatumIVreme } from "@/pomocno/datum";
import type { Repozitorijum } from "@/tipovi/api";
import { Sinhronizacija } from "./Sinhronizacija";

const OBRAZAC_ADRESE = /^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+?(\.git)?\/?$/;

type Svojstva = { timId: number; clanStudent: boolean; upravljac: boolean; naPromenu: () => void };

export function KarticaRepozitorijuma({ timId, clanStudent, upravljac, naPromenu }: Svojstva) {
  const obavesti = useObavestenja();
  const putanja = `/api/timovi/${timId}/repozitorijum`;
  const { podaci: repozitorijum, greska, ucitava, osvezi } = usePodaci<Repozitorijum>(putanja);
  const nemaRepozitorijuma = greska?.kod === "NIJE_PRONADJENO";
  const prijava = useAkcija<Repozitorijum>();
  const pregled = useAkcija<Repozitorijum>();
  const [adresa, setAdresa] = useState("");
  const [greskaAdrese, setGreskaAdrese] = useState<string>();
  const [izmena, setIzmena] = useState(false);
  const [odbijanje, setOdbijanje] = useState(false);
  const [razlog, setRazlog] = useState("");

  const osveziSve = () => {
    osvezi();
    naPromenu();
  };

  const posaljiPrijavu = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    if (!OBRAZAC_ADRESE.test(adresa.trim())) {
      setGreskaAdrese("Unesite adresu u obliku https://github.com/vlasnik/naziv.");
      return;
    }
    setGreskaAdrese(undefined);
    // Repozitorijum se proverava na GitHub-u (postoji, javan, nije prevelik), pa ovo moze potrajati.
    if (await prijava.izvrsi(repozitorijum ? "PUT" : "POST", putanja, { adresa: adresa.trim() })) {
      obavesti("uspeh", "Repozitorijum je prijavljen i ceka pregled nastavnika.");
      setIzmena(false);
      osveziSve();
    }
  };

  const pregledaj = async (statusPrijave: "ODOBRENA" | "ODBIJENA") => {
    if (!repozitorijum) return;
    const telo = statusPrijave === "ODBIJENA" ? { statusPrijave, razlogOdbijanja: razlog.trim() } : { statusPrijave };
    if (await pregled.izvrsi("PATCH", `/api/repozitorijumi/${repozitorijum.id}/pregled`, telo)) {
      obavesti("uspeh", statusPrijave === "ODOBRENA" ? "Prijava je odobrena." : "Prijava je odbijena.");
      setOdbijanje(false);
      setRazlog("");
      osveziSve();
    }
  };

  const formaPrijave = (
    <form onSubmit={posaljiPrijavu} noValidate className="space-y-3">
      <PoljeZaUnos
        oznaka="Adresa GitHub repozitorijuma"
        placeholder="https://github.com/vlasnik/naziv"
        value={adresa}
        onChange={(d) => setAdresa(d.target.value)}
        greska={greskaAdrese ?? (prijava.greska?.kod === "NEISPRAVNI_PODACI" ? prijava.greska.message : undefined)}
        opis="Repozitorijum mora biti javan. Posle prijave nastavnik je pregleda i odobrava."
        obavezno
      />
      {prijava.greska && prijava.greska.kod !== "NEISPRAVNI_PODACI" && <GreskaForme poruka={prijava.greska.message} />}
      <div className="flex gap-2">
        <Dugme type="submit" ucitava={prijava.salje}>
          {repozitorijum ? "Posalji izmenu" : "Prijavi repozitorijum"}
        </Dugme>
        {izmena && (
          <Dugme varijanta="sekundarno" onClick={() => setIzmena(false)}>
            Otkazi
          </Dugme>
        )}
      </div>
    </form>
  );

  if (ucitava && !repozitorijum && !greska) return <Kartica naslov="Repozitorijum"><Ucitavanje /></Kartica>;

  if (!repozitorijum) {
    return (
      <Kartica naslov="Repozitorijum" opis="Tim jos nije prijavio repozitorijum projekta.">
        {nemaRepozitorijuma && clanStudent ? formaPrijave : greska && !nemaRepozitorijuma ? <GreskaForme poruka={greska.message} /> : null}
      </Kartica>
    );
  }

  const mozeDaMenja = clanStudent && repozitorijum.statusPrijave !== "ODOBRENA";
  return (
    <Kartica
      naslov="Repozitorijum"
      akcije={
        <>
          {mozeDaMenja && !izmena && (
            <Dugme varijanta="sekundarno" velicina="malo" onClick={() => { prijava.ponistiGresku(); setAdresa(repozitorijum.adresa); setIzmena(true); }}>
              Izmeni prijavu
            </Dugme>
          )}
          {upravljac && repozitorijum.statusPrijave !== "ODOBRENA" && (
            <Dugme velicina="malo" ucitava={pregled.salje && !odbijanje} onClick={() => pregledaj("ODOBRENA")}>
              Odobri
            </Dugme>
          )}
          {upravljac && repozitorijum.statusPrijave !== "ODBIJENA" && (
            <Dugme varijanta="opasno" velicina="malo" onClick={() => { pregled.ponistiGresku(); setOdbijanje(true); }}>
              Odbij
            </Dugme>
          )}
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <a href={repozitorijum.adresa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-base font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          {repozitorijum.vlasnik}/{repozitorijum.naziv} ↗
        </a>
        <div className="flex flex-wrap items-center gap-2">
          <OznakaStatusa status={repozitorijum.statusPrijave} tekst={`Prijava: ${{ NA_CEKANJU: "na cekanju", ODOBRENA: "odobrena", ODBIJENA: "odbijena" }[repozitorijum.statusPrijave]}`} />
          {repozitorijum.kasni && <OznakaStatusa status="ODBIJENA" tekst="Prijavljeno posle roka" />}
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Prijavljeno {formatirajDatumIVreme(repozitorijum.datumPrijave)}
          {repozitorijum.datumPregleda && ` · pregledano ${formatirajDatumIVreme(repozitorijum.datumPregleda)}`}
        </p>
        {repozitorijum.statusPrijave === "ODBIJENA" && repozitorijum.razlogOdbijanja && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
            <strong>Razlog odbijanja:</strong> {repozitorijum.razlogOdbijanja}
          </p>
        )}
        {repozitorijum.statusPrijave === "NA_CEKANJU" && !upravljac && <p className="text-slate-500 dark:text-slate-400">Prijava ceka pregled nastavnika.</p>}
        {pregled.greska && !odbijanje && <GreskaForme poruka={pregled.greska.message} />}
      </div>

      {izmena && <div className="mt-4">{formaPrijave}</div>}
      {repozitorijum.statusPrijave === "ODOBRENA" && <Sinhronizacija repozitorijum={repozitorijum} naZavrsetak={osveziSve} />}

      <ModalniProzor otvoren={odbijanje} naZatvaranje={() => setOdbijanje(false)} naslov="Odbijanje prijave">
        <form
          onSubmit={(d) => {
            d.preventDefault();
            if (razlog.trim()) pregledaj("ODBIJENA");
          }}
          className="space-y-4"
        >
          <PoljeZaTekst
            oznaka="Razlog odbijanja"
            value={razlog}
            onChange={(d) => setRazlog(d.target.value)}
            opis="Tim vidi razlog i moze da prijavi ispravljen repozitorijum."
            obavezno
          />
          {pregled.greska && <GreskaForme poruka={pregled.greska.message} />}
          <div className="flex justify-end gap-2">
            <Dugme varijanta="sekundarno" onClick={() => setOdbijanje(false)}>
              Otkazi
            </Dugme>
            <Dugme type="submit" varijanta="opasno" disabled={!razlog.trim()} ucitava={pregled.salje}>
              Odbij prijavu
            </Dugme>
          </div>
        </form>
      </ModalniProzor>
    </Kartica>
  );
}
