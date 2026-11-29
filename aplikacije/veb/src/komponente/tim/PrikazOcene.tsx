"use client";

import { Kartica } from "@/komponente/Kartica";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { usePodaci } from "@/hookovi/usePodaci";
import { formatirajDatumIVreme } from "@/pomocno/datum";
import type { Ocena } from "@/tipovi/api";

// Objavljena ocena za clanove tima: ukupan broj poena i poeni po kriterijumu (traka prema maksimumu).
export function PrikazOcene({ timId }: { timId: number }) {
  const { podaci: ocena, greska, ucitava, osvezi } = usePodaci<Ocena>(`/api/timovi/${timId}/ocena`);

  if (greska?.kod === "NIJE_PRONADJENO") {
    return <PrazanPrikaz naslov="Ocena jos nije objavljena" opis="Kada nastavnik objavi ocenu, ovde ce se videti poeni po kriterijumima." />;
  }
  if (greska) return <PorukaOGresci greska={greska} ponovo={osvezi} />;
  if (ucitava || !ocena) return <Ucitavanje />;

  return (
    <Kartica
      naslov="Ocena tima"
      opis={`Objavljeno ${ocena.datumObjave ? formatirajDatumIVreme(ocena.datumObjave) : ""} · ocenio/la ${ocena.ocenio.ime} ${ocena.ocenio.prezime}`}
    >
      <p className="mb-6">
        <span className="text-5xl font-semibold tracking-tight tabular-nums">{ocena.ukupnoPoena}</span>
        <span className="text-xl text-slate-500 dark:text-slate-400"> / {ocena.maksPoena} poena</span>
      </p>
      <ul className="space-y-4">
        {ocena.stavke.map((s) => (
          <li key={s.kriterijum.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium">{s.kriterijum.naziv}</span>
              <span className="tabular-nums">
                <strong>{s.poeni}</strong>
                <span className="text-slate-500"> / {s.kriterijum.maksPoena}</span>
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={s.kriterijum.maksPoena}
              aria-valuenow={s.poeni}
              aria-label={s.kriterijum.naziv}
            >
              <div className="h-full rounded-full" style={{ width: `${(s.poeni / s.kriterijum.maksPoena) * 100}%`, background: "var(--serija-1)" }} />
            </div>
          </li>
        ))}
      </ul>
    </Kartica>
  );
}
