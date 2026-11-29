"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { FormaZadatka, type PodaciZadatka } from "@/komponente/FormaZadatka";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Tabela } from "@/komponente/Tabela";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatumIVreme, relativnoVreme } from "@/pomocno/datum";
import type { Zadatak } from "@/tipovi/api";

export function TabZadaci({ predmetId, upravljac }: { predmetId: number; upravljac: boolean }) {
  const router = useRouter();
  const obavesti = useObavestenja();
  const { podaci: zadaci, greska, ucitava, osvezi } = usePodaci<Zadatak[]>(`/api/predmeti/${predmetId}/zadaci`);
  const kreiranje = useAkcija<Zadatak>();
  const [noviOtvoren, setNoviOtvoren] = useState(false);

  const napravi = async (podaci: PodaciZadatka) => {
    const zadatak = await kreiranje.izvrsi("POST", `/api/predmeti/${predmetId}/zadaci`, podaci);
    if (zadatak) {
      obavesti("uspeh", "Zadatak je napravljen. Dodajte mu rubriku za ocenjivanje.");
      router.push(`/zadaci/${zadatak.id}`);
    }
  };

  return (
    <>
      {upravljac && (
        <div className="mb-4 flex justify-end">
          <Dugme onClick={() => { kreiranje.ponistiGresku(); setNoviOtvoren(true); }}>Novi zadatak</Dugme>
        </div>
      )}
      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !zadaci && <Ucitavanje />}
      {zadaci &&
        (zadaci.length === 0 ? (
          <PrazanPrikaz naslov="Predmet jos nema zadatke" />
        ) : (
          <Tabela
            kolone={[
              {
                kljuc: "naslov",
                naslov: "Zadatak",
                prikaz: (z) => (
                  <Link href={`/zadaci/${z.id}`} className="font-medium hover:underline">
                    {z.naslov}
                  </Link>
                ),
              },
              {
                kljuc: "rok",
                naslov: "Rok",
                prikaz: (z) => (
                  <span className={new Date(z.rok).getTime() <= Date.now() ? "text-red-600 dark:text-red-400" : ""}>
                    {formatirajDatumIVreme(z.rok)} <span className="text-slate-500">({relativnoVreme(z.rok)})</span>
                  </span>
                ),
              },
              { kljuc: "tim", naslov: "Velicina tima", prikaz: (z) => `do ${z.maksVelicinaTima}`, poravnanje: "desno" },
              { kljuc: "timovi", naslov: "Timova", prikaz: (z) => z._count.timovi, poravnanje: "desno" },
              {
                kljuc: "rubrika",
                naslov: "Rubrika",
                poravnanje: "desno",
                prikaz: (z) =>
                  z.kriterijumi.length === 0 ? (
                    <span className="text-amber-700 dark:text-amber-400">nije zadata</span>
                  ) : (
                    `${z.kriterijumi.length} krit. · ${z.kriterijumi.reduce((s, k) => s + k.maksPoena, 0)} p.`
                  ),
              },
            ]}
            redovi={zadaci}
            kljucReda={(z) => z.id}
          />
        ))}

      {upravljac && (
        <ModalniProzor otvoren={noviOtvoren} naZatvaranje={() => setNoviOtvoren(false)} naslov="Novi zadatak">
          <FormaZadatka naSlanje={napravi} naOtkazivanje={() => setNoviOtvoren(false)} salje={kreiranje.salje} greska={kreiranje.greska} />
        </ModalniProzor>
      )}
    </>
  );
}
