"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import type { Stranica, Tim, TimZaStudente } from "@/tipovi/api";

const imena = (t: TimZaStudente) => t.clanovi.map((c) => `${c.korisnik.ime} ${c.korisnik.prezime}`).join(", ");

// Timovi zadatka: nastavnik vidi repozitorijum i ocenu, student samo nazive i clanove.
export function TimoviZadatka({ zadatakId, upravljac, maksVelicinaTima, maksPoena }: { zadatakId: number; upravljac: boolean; maksVelicinaTima: number; maksPoena: number }) {
  const [pretraga, setPretraga] = useState("");
  const [stranica, setStranica] = useState(1);
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Tim | TimZaStudente>>(`/api/zadaci/${zadatakId}/timovi`, {
    pretraga: odlozena,
    stranica,
    poStranici: 20,
  });
  useEffect(() => setStranica(1), [odlozena]);

  return (
    <>
      <div className="mb-4 max-w-sm">
        <PoljeZaUnos oznaka="Pretraga timova" type="search" placeholder="Naziv tima" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
      </div>
      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci && (
        <>
          {upravljac ? (
            <Tabela
              kolone={[
                { kljuc: "naziv", naslov: "Tim", prikaz: (t) => <Link href={`/timovi/${t.id}`} className="font-medium hover:underline">{t.naziv}</Link> },
                { kljuc: "clanovi", naslov: `Clanovi (do ${maksVelicinaTima})`, prikaz: (t) => <span title={imena(t)}>{t.clanovi.length} · {imena(t)}</span> },
                {
                  kljuc: "repozitorijum",
                  naslov: "Repozitorijum",
                  prikaz: (t) => {
                    const r = (t as Tim).repozitorijum;
                    return r ? (
                      <span className="flex flex-wrap items-center gap-1.5">
                        <OznakaStatusa status={r.statusPrijave} />
                        {r.kasni && <OznakaStatusa status="ODBIJENA" tekst="Kasni" />}
                        {r.statusPrijave === "ODOBRENA" && <OznakaStatusa status={r.statusSinhronizacije} tekst={`Sinhr.: ${r.statusSinhronizacije === "NIJE_POKRENUTA" ? "nije pokrenuta" : r.statusSinhronizacije.toLowerCase().replace("_", " ")}`} />}
                      </span>
                    ) : (
                      <span className="text-slate-500">nije prijavljen</span>
                    );
                  },
                },
                {
                  kljuc: "ocena",
                  naslov: "Ocena",
                  poravnanje: "desno",
                  prikaz: (t) => {
                    const o = (t as Tim).ocena;
                    return o ? <span className="flex items-center justify-end gap-2">{o.ukupnoPoena}/{maksPoena} <OznakaStatusa status={o.status} /></span> : "–";
                  },
                },
              ]}
              redovi={podaci.stavke}
              kljucReda={(t) => t.id}
              porukaKadaJePrazno={odlozena ? "Nijedan tim ne odgovara pretrazi." : "Jos nema timova."}
            />
          ) : (
            <Tabela
              kolone={[
                { kljuc: "naziv", naslov: "Tim", prikaz: (t) => <span className="font-medium">{t.naziv}</span> },
                { kljuc: "clanovi", naslov: "Clanovi", prikaz: imena },
              ]}
              redovi={podaci.stavke}
              kljucReda={(t) => t.id}
              porukaKadaJePrazno={odlozena ? "Nijedan tim ne odgovara pretrazi." : "Jos nema timova."}
            />
          )}
          <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
        </>
      )}
    </>
  );
}
