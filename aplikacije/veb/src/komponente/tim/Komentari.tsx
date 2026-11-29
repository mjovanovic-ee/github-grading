"use client";

import { useState, type FormEvent } from "react";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { Kartica } from "@/komponente/Kartica";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { Paginacija } from "@/komponente/Paginacija";
import { PoljeZaTekst } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatumIVreme, relativnoVreme } from "@/pomocno/datum";
import type { Komentar, Korisnik, Stranica } from "@/tipovi/api";

const MAKS_DUZINA = 5000;

type Svojstva = { timId: number; korisnik: Korisnik; upravljac: boolean };

// Komentari nastavnika na projekat; clanovi tima ih vide odmah.
export function Komentari({ timId, korisnik, upravljac }: Svojstva) {
  const obavesti = useObavestenja();
  const [stranica, setStranica] = useState(1);
  const { podaci, greska, ucitava, osvezi } = usePodaci<Stranica<Komentar>>(`/api/timovi/${timId}/komentari`, { stranica, poStranici: 10 });
  const novi = useAkcija<Komentar>();
  const izmena = useAkcija<Komentar>();
  const brisanje = useAkcija();
  const [tekst, setTekst] = useState("");
  const [uIzmeni, setUIzmeni] = useState<{ id: number; tekst: string } | null>(null);
  const [zaBrisanje, setZaBrisanje] = useState<Komentar | null>(null);

  const posalji = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    if (!tekst.trim()) return;
    if (await novi.izvrsi("POST", `/api/timovi/${timId}/komentari`, { sadrzaj: tekst.trim() })) {
      setTekst("");
      setStranica(1);
      osvezi();
      obavesti("uspeh", "Komentar je dodat.");
    }
  };

  const sacuvajIzmenu = async () => {
    if (!uIzmeni?.tekst.trim()) return;
    if (await izmena.izvrsi("PUT", `/api/komentari/${uIzmeni.id}`, { sadrzaj: uIzmeni.tekst.trim() })) {
      setUIzmeni(null);
      osvezi();
    }
  };

  const obrisi = async () => {
    if (!zaBrisanje) return;
    if (await brisanje.izvrsi("DELETE", `/api/komentari/${zaBrisanje.id}`)) {
      setZaBrisanje(null);
      osvezi();
      obavesti("uspeh", "Komentar je obrisan.");
    }
  };

  return (
    <div className="space-y-6">
      {upravljac && (
        <Kartica naslov="Novi komentar" opis="Clanovi tima vide komentar odmah, nezavisno od ocene.">
          <form onSubmit={posalji} noValidate className="space-y-3">
            <PoljeZaTekst
              oznaka="Komentar"
              value={tekst}
              maxLength={MAKS_DUZINA}
              onChange={(d) => setTekst(d.target.value)}
              opis={`${tekst.length}/${MAKS_DUZINA} znakova`}
            />
            {novi.greska && <GreskaForme poruka={novi.greska.message} />}
            <Dugme type="submit" ucitava={novi.salje} disabled={!tekst.trim()}>
              Objavi komentar
            </Dugme>
          </form>
        </Kartica>
      )}

      {greska && <PorukaOGresci greska={greska} ponovo={osvezi} />}
      {ucitava && !podaci && <Ucitavanje />}
      {podaci &&
        (podaci.stavke.length === 0 ? (
          <PrazanPrikaz naslov="Jos nema komentara" opis={upravljac ? undefined : "Ovde ce se pojaviti povratne informacije nastavnika."} />
        ) : (
          <>
            <ul className="space-y-3">
              {podaci.stavke.map((k) => {
                const svoj = k.autorId === korisnik.id;
                const izmenjen = new Date(k.datumIzmene).getTime() - new Date(k.datumKreiranja).getTime() > 1000;
                return (
                  <li key={k.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm">
                        <span className="font-medium">
                          {k.autor.ime} {k.autor.prezime}
                        </span>{" "}
                        <span className="text-slate-500 dark:text-slate-400" title={formatirajDatumIVreme(k.datumKreiranja)}>
                          · {relativnoVreme(k.datumKreiranja)}
                          {izmenjen && " · izmenjeno"}
                        </span>
                      </p>
                      {(svoj || korisnik.uloga === "ADMIN") && uIzmeni?.id !== k.id && (
                        <div className="flex gap-1">
                          {svoj && (
                            <Dugme velicina="malo" varijanta="tiho" onClick={() => { izmena.ponistiGresku(); setUIzmeni({ id: k.id, tekst: k.sadrzaj }); }}>
                              Izmeni
                            </Dugme>
                          )}
                          <Dugme velicina="malo" varijanta="tiho" onClick={() => { brisanje.ponistiGresku(); setZaBrisanje(k); }}>
                            Obrisi
                          </Dugme>
                        </div>
                      )}
                    </div>
                    {uIzmeni?.id === k.id ? (
                      <div className="space-y-2">
                        <PoljeZaTekst oznaka="Izmena komentara" value={uIzmeni.tekst} maxLength={MAKS_DUZINA} onChange={(d) => setUIzmeni({ id: k.id, tekst: d.target.value })} />
                        {izmena.greska && <GreskaForme poruka={izmena.greska.message} />}
                        <div className="flex gap-2">
                          <Dugme velicina="malo" onClick={sacuvajIzmenu} ucitava={izmena.salje} disabled={!uIzmeni.tekst.trim()}>
                            Sacuvaj
                          </Dugme>
                          <Dugme velicina="malo" varijanta="sekundarno" onClick={() => setUIzmeni(null)}>
                            Otkazi
                          </Dugme>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{k.sadrzaj}</p>
                    )}
                  </li>
                );
              })}
            </ul>
            <Paginacija stranica={podaci.stranica} poStranici={podaci.poStranici} ukupno={podaci.ukupno} naPromenu={setStranica} />
          </>
        ))}

      <ModalPotvrde
        otvoren={zaBrisanje !== null}
        naslov="Brisanje komentara"
        tekstPotvrde="Obrisi"
        naPotvrdu={obrisi}
        naOtkazivanje={() => setZaBrisanje(null)}
        salje={brisanje.salje}
      >
        <p>Obrisati komentar? Ova akcija se ne moze ponistiti.</p>
        {brisanje.greska && <div className="mt-3"><PorukaOGresci greska={brisanje.greska} /></div>}
      </ModalPotvrde>
    </div>
  );
}
