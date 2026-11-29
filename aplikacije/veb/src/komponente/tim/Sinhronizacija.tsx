"use client";

import { useState } from "react";
import { GreskaApi, pozovi } from "@/api/klijent";
import { Dugme } from "@/komponente/Dugme";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatumIVreme, relativnoVreme } from "@/pomocno/datum";
import type { Repozitorijum, RezultatSinhronizacije } from "@/tipovi/api";

type Stanje =
  | { vrsta: "miruje" }
  | { vrsta: "u_toku" }
  | { vrsta: "uspeh"; povuceno: RezultatSinhronizacije["povuceno"] }
  | { vrsta: "greska"; poruka: string };

// Rucna sinhronizacija sa GitHub-om: prikazuje tok (u toku / uspeh sa brojem povucenih zapisa / greska sa razlogom).
export function Sinhronizacija({ repozitorijum, naZavrsetak }: { repozitorijum: Repozitorijum; naZavrsetak: () => void }) {
  const obavesti = useObavestenja();
  const [stanje, setStanje] = useState<Stanje>({ vrsta: "miruje" });

  const pokreni = async () => {
    setStanje({ vrsta: "u_toku" });
    try {
      const rezultat = await pozovi<RezultatSinhronizacije>(`/api/repozitorijumi/${repozitorijum.id}/sinhronizacija`, { metod: "POST" });
      setStanje({ vrsta: "uspeh", povuceno: rezultat.povuceno });
      obavesti("uspeh", "Sinhronizacija je zavrsena.");
    } catch (izuzetak) {
      setStanje({ vrsta: "greska", poruka: izuzetak instanceof GreskaApi ? izuzetak.message : "Sinhronizacija nije uspela." });
    }
    naZavrsetak();
  };

  const uToku = stanje.vrsta === "u_toku";
  return (
    <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium">
            Sinhronizacija sa GitHub-om
            <OznakaStatusa status={uToku ? "U_TOKU" : repozitorijum.statusSinhronizacije} />
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {repozitorijum.poslednjaSinhronizacija
              ? `Poslednja uspesna: ${formatirajDatumIVreme(repozitorijum.poslednjaSinhronizacija)} (${relativnoVreme(repozitorijum.poslednjaSinhronizacija)})`
              : "Podaci jos nisu povuceni."}
          </p>
        </div>
        <Dugme onClick={pokreni} ucitava={uToku}>
          {uToku ? "Povlacenje podataka..." : "Sinhronizuj"}
        </Dugme>
      </div>

      <div aria-live="polite" className="mt-3 text-sm">
        {uToku && <p className="text-slate-500 dark:text-slate-400">Povlace se komitovi, pull zahtevi i tiketi. Ovo moze potrajati nekoliko sekundi.</p>}
        {stanje.vrsta === "uspeh" && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
            Povuceno: {stanje.povuceno.komitovi} komitova, {stanje.povuceno.pullZahtevi} pull zahteva i {stanje.povuceno.tiketi} tiketa.
          </p>
        )}
        {stanje.vrsta === "greska" && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-900 dark:bg-red-950/50 dark:text-red-200">
            {stanje.poruka}
          </p>
        )}
        {stanje.vrsta === "miruje" && repozitorijum.statusSinhronizacije === "NEUSPESNA" && repozitorijum.greskaSinhronizacije && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-red-900 dark:bg-red-950/50 dark:text-red-200">
            Poslednja sinhronizacija nije uspela: {repozitorijum.greskaSinhronizacije}
          </p>
        )}
      </div>
    </div>
  );
}
