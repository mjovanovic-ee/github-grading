"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import { Dugme } from "@/komponente/Dugme";
import { Kartica } from "@/komponente/Kartica";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { usePodaci } from "@/hookovi/usePodaci";
import { formatirajDatum } from "@/pomocno/datum";
import type { Doprinos, StavkaDoprinosa } from "@/tipovi/api";

// Boja prati clana (redosled clanova sa API-ja), a ne njegov rang - promena perioda ne prefarbava clanove.
const bojaClana = (indeks: number) => `var(--serija-${(indeks % 8) + 1})`;
const BOJA_OSTALIH = "var(--serija-ostali)";
const procenat = (vrednost: number) => `${vrednost.toLocaleString("sr-Latn-RS")}%`;

type Red = StavkaDoprinosa & { kljuc: string; naziv: string; boja: string; bezGithuba?: boolean };
type BrziPeriod = "sve" | "7" | "30";

// Od pocetka izabranog dana / do kraja izabranog dana, u lokalnom vremenu.
const pocetakDana = (datum: string) => new Date(`${datum}T00:00:00`).toISOString();
const krajDana = (datum: string) => new Date(`${datum}T23:59:59.999`).toISOString();
const danasMinus = (dani: number) => {
  const d = new Date();
  d.setDate(d.getDate() - dani);
  return d.toISOString().slice(0, 10);
};

function zbirOstalih(ostali: Doprinos["ostaliAutori"]): StavkaDoprinosa {
  const zbir = { komitovi: 0, udeoKomitova: 0, dodateLinije: 0, obrisaneLinije: 0, pullZahtevi: { ukupno: 0, spojeni: 0 }, tiketi: { ukupno: 0, zatvoreni: 0 } };
  for (const o of ostali) {
    zbir.komitovi += o.komitovi;
    zbir.udeoKomitova += o.udeoKomitova;
    zbir.dodateLinije += o.dodateLinije;
    zbir.obrisaneLinije += o.obrisaneLinije;
    zbir.pullZahtevi.ukupno += o.pullZahtevi.ukupno;
    zbir.pullZahtevi.spojeni += o.pullZahtevi.spojeni;
    zbir.tiketi.ukupno += o.tiketi.ukupno;
    zbir.tiketi.zatvoreni += o.tiketi.zatvoreni;
  }
  zbir.udeoKomitova = Math.round(zbir.udeoKomitova * 10) / 10;
  return zbir;
}

export function TabDoprinos({ repozitorijumId }: { repozitorijumId: number }) {
  const [brzi, setBrzi] = useState<BrziPeriod | null>("sve");
  const [od, setOd] = useState("");
  const [doDatuma, setDoDatuma] = useState("");

  const izaberiBrzi = (vrednost: BrziPeriod) => {
    setBrzi(vrednost);
    setOd(vrednost === "sve" ? "" : danasMinus(Number(vrednost)));
    setDoDatuma("");
  };
  const { podaci, greska, ucitava, osvezi } = usePodaci<Doprinos>(`/api/repozitorijumi/${repozitorijumId}/doprinos`, {
    od: od ? pocetakDana(od) : undefined,
    do: doDatuma ? krajDana(doDatuma) : undefined,
  });

  const redovi: Red[] = podaci
    ? [
        ...podaci.clanovi.map((c, i) => ({
          ...c,
          kljuc: `clan-${c.korisnik.id}`,
          naziv: `${c.korisnik.ime} ${c.korisnik.prezime}`,
          boja: bojaClana(i),
          bezGithuba: !c.korisnik.githubKorisnickoIme,
        })),
        ...(podaci.ostaliAutori.length > 0
          ? [{ ...zbirOstalih(podaci.ostaliAutori), kljuc: "ostali", naziv: "Ostali autori", boja: BOJA_OSTALIH }]
          : []),
      ]
    : [];
  const bezGithuba = podaci?.clanovi.filter((c) => !c.korisnik.githubKorisnickoIme) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3" role="group" aria-label="Period">
        {(
          [
            ["sve", "Ceo period"],
            ["30", "Poslednjih 30 dana"],
            ["7", "Poslednjih 7 dana"],
          ] as const
        ).map(([vrednost, naziv]) => (
          <Dugme key={vrednost} velicina="malo" varijanta={brzi === vrednost ? "primarno" : "sekundarno"} aria-pressed={brzi === vrednost} onClick={() => izaberiBrzi(vrednost)}>
            {naziv}
          </Dugme>
        ))}
        <div className="w-40">
          <PoljeZaUnos oznaka="Od" type="date" value={od} max={doDatuma || undefined} onChange={(d) => { setBrzi(null); setOd(d.target.value); }} />
        </div>
        <div className="w-40">
          <PoljeZaUnos oznaka="Do" type="date" value={doDatuma} min={od || undefined} onChange={(d) => { setBrzi(null); setDoDatuma(d.target.value); }} />
        </div>
      </div>

      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}

      {podaci && (
        <div className={`space-y-6 ${ucitava ? "opacity-60" : ""}`}>
          {podaci.repozitorijum.statusSinhronizacije === "NIJE_POKRENUTA" && (
            <PrazanPrikaz naslov="Podaci jos nisu povuceni sa GitHub-a" opis="Pokrenite sinhronizaciju na kartici Pregled." />
          )}
          {bezGithuba.length > 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Bez GitHub korisnickog imena: {bezGithuba.map((c) => `${c.korisnik.ime} ${c.korisnik.prezime}`).join(", ")}. Njihovi komitovi se
              ne mogu povezati sa clanom tima, pa se vode medju ostalim autorima.
            </p>
          )}

          {podaci.ukupnoKomitova === 0 && podaci.repozitorijum.statusSinhronizacije !== "NIJE_POKRENUTA" ? (
            <PrazanPrikaz naslov="Nema komitova u izabranom periodu" />
          ) : podaci.ukupnoKomitova > 0 ? (
            <>
              <Kartica naslov="Udeo u komitovima" opis={opisPerioda(podaci, od, doDatuma)}>
                <TrakaUdela redovi={redovi} />
              </Kartica>
              <Kartica naslov="Komitovi po clanu">
                <GrafikonKomitova redovi={redovi} />
              </Kartica>
            </>
          ) : null}

          <Kartica naslov="Pregled po clanu" opis="Sve vrednosti sa grafikona, uz izmenjene linije, pull zahteve i tikete.">
            <Tabela
              kolone={[
                {
                  kljuc: "clan",
                  naslov: "Clan",
                  prikaz: (r: Red) => (
                    <span className="flex items-center gap-2">
                      <span className="size-2.5 shrink-0 rounded-sm" style={{ background: r.boja }} aria-hidden />
                      {r.naziv}
                      {r.bezGithuba && <span className="text-xs text-amber-700 dark:text-amber-400">(bez GitHub imena)</span>}
                    </span>
                  ),
                },
                { kljuc: "komitovi", naslov: "Komitovi", prikaz: (r) => r.komitovi, poravnanje: "desno" },
                { kljuc: "udeo", naslov: "Udeo", prikaz: (r) => procenat(r.udeoKomitova), poravnanje: "desno" },
                { kljuc: "dodate", naslov: "+ linija", prikaz: (r) => r.dodateLinije.toLocaleString("sr-Latn-RS"), poravnanje: "desno" },
                { kljuc: "obrisane", naslov: "− linija", prikaz: (r) => r.obrisaneLinije.toLocaleString("sr-Latn-RS"), poravnanje: "desno" },
                { kljuc: "pr", naslov: "PR (spojeni)", prikaz: (r) => `${r.pullZahtevi.ukupno} (${r.pullZahtevi.spojeni})`, poravnanje: "desno" },
                { kljuc: "tiketi", naslov: "Tiketi (zatvoreni)", prikaz: (r) => `${r.tiketi.ukupno} (${r.tiketi.zatvoreni})`, poravnanje: "desno" },
              ]}
              redovi={redovi}
              kljucReda={(r) => r.kljuc}
            />
          </Kartica>

          {podaci.ostaliAutori.length > 0 && (
            <Kartica naslov="Ostali autori" opis="GitHub nalozi koji nisu povezani ni sa jednim clanom tima.">
              <Tabela
                kolone={[
                  { kljuc: "ime", naslov: "GitHub ime", prikaz: (o) => (o.githubIme === "nepoznat" ? <span title="GitHub nije povezao komit ni sa jednim nalogom (email iz komita nije dodat na nalog)">nepoznat autor</span> : `@${o.githubIme}`) },
                  { kljuc: "komitovi", naslov: "Komitovi", prikaz: (o) => o.komitovi, poravnanje: "desno" },
                  { kljuc: "udeo", naslov: "Udeo", prikaz: (o) => procenat(o.udeoKomitova), poravnanje: "desno" },
                  { kljuc: "pr", naslov: "PR", prikaz: (o) => o.pullZahtevi.ukupno, poravnanje: "desno" },
                  { kljuc: "tiketi", naslov: "Tiketi", prikaz: (o) => o.tiketi.ukupno, poravnanje: "desno" },
                ]}
                redovi={[...podaci.ostaliAutori].sort((a, b) => b.komitovi - a.komitovi)}
                kljucReda={(o) => o.githubIme}
              />
            </Kartica>
          )}
        </div>
      )}
    </div>
  );
}

function opisPerioda(podaci: Doprinos, od: string, doDatuma: string) {
  const ukupno = `${podaci.ukupnoKomitova} komitova`;
  if (!od && !doDatuma) return `${ukupno} od pocetka projekta`;
  return `${ukupno} · ${od ? formatirajDatum(od) : "pocetak"} – ${doDatuma ? formatirajDatum(doDatuma) : "danas"}`;
}

// Udeo celine kao jedna naslagana traka (umesto pite), sa legendom koja nosi imena i procente.
function TrakaUdela({ redovi }: { redovi: Red[] }) {
  const saKomitovima = redovi.filter((r) => r.komitovi > 0);
  return (
    <div>
      <div className="flex h-8 w-full gap-0.5 overflow-hidden rounded" role="img" aria-label={saKomitovima.map((r) => `${r.naziv} ${procenat(r.udeoKomitova)}`).join(", ")}>
        {saKomitovima.map((r) => (
          <div
            key={r.kljuc}
            title={`${r.naziv}: ${r.komitovi} komitova (${procenat(r.udeoKomitova)})`}
            className="h-full first:rounded-l last:rounded-r"
            style={{ width: `${r.udeoKomitova}%`, minWidth: 4, background: r.boja }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {redovi.map((r) => (
          <li key={r.kljuc} className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: r.boja }} aria-hidden />
            <span className="text-slate-600 dark:text-slate-300">{r.naziv}</span>
            <span className="font-semibold tabular-nums">{procenat(r.udeoKomitova)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SadrzajOblacica({ active, payload }: TooltipContentProps) {
  const red = active ? (payload?.[0]?.payload as Red | undefined) : undefined;
  if (!red) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <span className="h-0.5 w-3" style={{ background: red.boja }} aria-hidden />
        {red.naziv}
      </p>
      <p className="mt-1 font-semibold tabular-nums">
        {red.komitovi} komitova · {procenat(red.udeoKomitova)}
      </p>
      <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
        +{red.dodateLinije.toLocaleString("sr-Latn-RS")} / −{red.obrisaneLinije.toLocaleString("sr-Latn-RS")} linija
      </p>
    </div>
  );
}

// Horizontalni stubici: jedna mera (broj komitova), jedna osa, boja po clanu.
function GrafikonKomitova({ redovi }: { redovi: Red[] }) {
  const visina = Math.max(120, redovi.length * 44 + 40);
  return (
    <div style={{ height: visina }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={redovi} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 8 }} barCategoryGap={10}>
          <CartesianGrid horizontal={false} stroke="var(--grafikon-mreza)" />
          <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--grafikon-tekst)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="naziv" width={140} tick={{ fill: "var(--grafikon-tekst)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={SadrzajOblacica} cursor={{ fill: "var(--grafikon-mreza)", opacity: 0.6 }} />
          <Bar dataKey="komitovi" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {redovi.map((r) => (
              <Cell key={r.kljuc} fill={r.boja} />
            ))}
            <LabelList dataKey="komitovi" position="right" fill="var(--grafikon-tekst)" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
