"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { NaslovStranice } from "@/komponente/NaslovStranice";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { ClanoviTima } from "@/komponente/tim/ClanoviTima";
import { FormaOcene } from "@/komponente/tim/FormaOcene";
import { KarticaRepozitorijuma } from "@/komponente/tim/KarticaRepozitorijuma";
import { Komentari } from "@/komponente/tim/Komentari";
import { PrikazOcene } from "@/komponente/tim/PrikazOcene";
import { TabAktivnost } from "@/komponente/tim/TabAktivnost";
import { TabDoprinos } from "@/komponente/tim/TabDoprinos";
import { Tabovi } from "@/komponente/Tabovi";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { usePodaci } from "@/hookovi/usePodaci";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { formatirajDatumIVreme, relativnoVreme } from "@/pomocno/datum";
import type { Predmet, Tim } from "@/tipovi/api";

type Tab = "pregled" | "doprinos" | "aktivnost" | "ocena" | "komentari";

export default function DetaljiTima() {
  const { id } = useParams<{ id: string }>();
  const { korisnik } = useAutentifikacija();
  const { podaci: tim, greska, ucitava, osvezi } = usePodaci<Tim>(`/api/timovi/${id}`);
  const { podaci: predmet } = usePodaci<Predmet>(tim?.zadatak ? `/api/predmeti/${tim.zadatak.predmetId}` : null);
  const [tab, setTab] = useState<Tab>("pregled");

  if (greska) return <PorukaOGresci greska={greska} ponovo={osvezi} />;
  if ((ucitava && !tim) || !tim || !korisnik || !tim.zadatak) return <Ucitavanje />;

  const upravljac = korisnik.uloga === "ADMIN" || (predmet?.nastavnici.some((n) => n.nastavnik.id === korisnik.id) ?? false);
  const clanStudent = korisnik.uloga === "STUDENT" && tim.clanovi.some((c) => c.korisnik.id === korisnik.id);
  const odobren = tim.repozitorijum?.statusPrijave === "ODOBRENA";
  const zadatak = tim.zadatak;

  return (
    <>
      <NaslovStranice
        iznad={
          <Link href={`/zadaci/${zadatak.id}`} className="hover:underline">
            ← {zadatak.naslov}
            {predmet && ` · ${predmet.sifra}`}
          </Link>
        }
        naslov={tim.naziv}
        opis={
          <span className={new Date(zadatak.rok).getTime() <= Date.now() ? "text-red-600 dark:text-red-400" : ""}>
            Rok {formatirajDatumIVreme(zadatak.rok)} ({relativnoVreme(zadatak.rok)})
          </span>
        }
      />

      <Tabovi
        stavke={[
          { kljuc: "pregled", naziv: "Pregled" },
          { kljuc: "doprinos", naziv: "Doprinos" },
          { kljuc: "aktivnost", naziv: "Aktivnost" },
          { kljuc: "ocena", naziv: tim.ocena ? `Ocena (${tim.ocena.ukupnoPoena})` : "Ocena" },
          { kljuc: "komentari", naziv: "Komentari" },
        ]}
        aktivan={tab}
        naPromenu={setTab}
      />

      {tab === "pregled" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <KarticaRepozitorijuma timId={tim.id} clanStudent={clanStudent} upravljac={upravljac} naPromenu={osvezi} />
          <ClanoviTima tim={tim} korisnik={korisnik} upravljac={upravljac} naPromenu={osvezi} />
        </div>
      )}
      {tab === "ocena" &&
        (upravljac ? (
          <FormaOcene timId={tim.id} zadatakId={zadatak.id} repozitorijumOdobren={odobren} naPromenu={osvezi} />
        ) : (
          <PrikazOcene timId={tim.id} />
        ))}
      {tab === "komentari" && <Komentari timId={tim.id} korisnik={korisnik} upravljac={upravljac} />}
      {(tab === "doprinos" || tab === "aktivnost") &&
        (!tim.repozitorijum || !odobren ? (
          <PrazanPrikaz
            naslov="Metrike jos nisu dostupne"
            opis={tim.repozitorijum ? "Metrike se prikupljaju kada nastavnik odobri prijavljeni repozitorijum." : "Tim jos nije prijavio repozitorijum."}
          />
        ) : tab === "doprinos" ? (
          <TabDoprinos repozitorijumId={tim.repozitorijum.id} />
        ) : (
          <TabAktivnost repozitorijumId={tim.repozitorijum.id} adresa={tim.repozitorijum.adresa} clanovi={tim.clanovi.map((c) => c.korisnik)} />
        ))}
    </>
  );
}
