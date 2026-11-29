"use client";

import { useEffect, useState, type FormEvent } from "react";
import { pozovi } from "@/api/klijent";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { Kartica } from "@/komponente/Kartica";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { OznakaStatusa } from "@/komponente/OznakaStatusa";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { PrazanPrikaz } from "@/komponente/PrazanPrikaz";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAkcija } from "@/hookovi/useAkcija";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import { formatirajDatumIVreme } from "@/pomocno/datum";
import type { Ocena, Rubrika } from "@/tipovi/api";

type Svojstva = { timId: number; zadatakId: number; repozitorijumOdobren: boolean; naPromenu: () => void };

// Ocenjivanje po rubrici: poeni po kriterijumu, zbir uzivo, cuvanje nacrta i objava.
// Nacrt moze biti delimican; objava (i izmena objavljene ocene) traze poene za svaki kriterijum.
export function FormaOcene({ timId, zadatakId, repozitorijumOdobren, naPromenu }: Svojstva) {
  const obavesti = useObavestenja();
  const putanja = `/api/timovi/${timId}/ocena`;
  const rubrika = usePodaci<Rubrika>(`/api/zadaci/${zadatakId}/kriterijumi`);
  const ocena = usePodaci<Ocena>(putanja);
  const nemaOcene = ocena.greska?.kod === "NIJE_PRONADJENO";
  const cuvanje = useAkcija<Ocena>();
  const brisanje = useAkcija();
  const [poeni, setPoeni] = useState<Record<number, string>>({});
  const [greske, setGreske] = useState<Record<number, string>>({});
  const [potvrdaBrisanja, setPotvrdaBrisanja] = useState(false);

  // Polja se popunjavaju sacuvanim poenima kad stigne ocena (i posle svakog cuvanja).
  const verzijaOcene = ocena.podaci?.datumIzmene;
  useEffect(() => {
    if (ocena.podaci) setPoeni(Object.fromEntries(ocena.podaci.stavke.map((s) => [s.kriterijum.id, String(s.poeni)])));
  }, [verzijaOcene]);

  if (!repozitorijumOdobren) {
    return <PrazanPrikaz naslov="Tim jos ne moze biti ocenjen" opis="Ocenjivanje je moguce kada je repozitorijum tima odobren." />;
  }
  if (rubrika.greska) return <PorukaOGresci greska={rubrika.greska} ponovo={rubrika.osvezi} />;
  if (ocena.greska && !nemaOcene) return <PorukaOGresci greska={ocena.greska} ponovo={ocena.osvezi} />;
  if (!rubrika.podaci || (!ocena.podaci && !nemaOcene)) return <Ucitavanje />;

  const kriterijumi = rubrika.podaci.kriterijumi;
  if (kriterijumi.length === 0) {
    return <PrazanPrikaz naslov="Zadatak nema rubriku" opis="Dodajte kriterijume na stranici zadatka da biste ocenili tim." />;
  }

  const postojeca = ocena.podaci;
  const objavljena = postojeca?.status === "OBJAVLJENA";
  const popunjeni = kriterijumi.filter((k) => poeni[k.id]?.trim());
  const sviPopunjeni = popunjeni.length === kriterijumi.length;
  const zbir = popunjeni.reduce((s, k) => s + (Number(poeni[k.id]) || 0), 0);

  const proveri = () => {
    const nove: Record<number, string> = {};
    for (const k of kriterijumi) {
      const vrednost = poeni[k.id]?.trim();
      if (!vrednost) continue;
      const broj = Number(vrednost);
      if (!Number.isInteger(broj) || broj < 0 || broj > k.maksPoena) nove[k.id] = `Ceo broj od 0 do ${k.maksPoena}.`;
    }
    setGreske(nove);
    return Object.keys(nove).length === 0;
  };

  const sacuvaj = async (objavi: boolean) => {
    if (!proveri()) return;
    const stavke = popunjeni.map((k) => ({ kriterijumId: k.id, poeni: Number(poeni[k.id]) }));
    const sacuvana = await cuvanje.izvrsi("PUT", putanja, { stavke });
    if (!sacuvana) return;
    if (objavi) {
      try {
        await pozovi(`${putanja}/objava`, { metod: "POST" });
        obavesti("uspeh", "Ocena je objavljena. Clanovi tima je sada vide.");
      } catch (izuzetak) {
        obavesti("greska", izuzetak instanceof Error ? izuzetak.message : "Objava nije uspela.");
      }
    } else {
      obavesti("uspeh", objavljena ? "Objavljena ocena je izmenjena." : "Nacrt ocene je sacuvan.");
    }
    ocena.osvezi();
    naPromenu();
  };

  const obrisi = async () => {
    if (await brisanje.izvrsi("DELETE", putanja)) {
      obavesti("uspeh", "Nacrt ocene je obrisan.");
      setPotvrdaBrisanja(false);
      setPoeni({});
      ocena.osvezi();
      naPromenu();
    }
  };

  return (
    <Kartica
      naslov="Ocena tima"
      opis={
        postojeca
          ? `Poslednju izmenu uneo/la ${postojeca.ocenio.ime} ${postojeca.ocenio.prezime}, ${formatirajDatumIVreme(postojeca.datumIzmene)}`
          : "Tim jos nije ocenjen."
      }
      akcije={postojeca && <OznakaStatusa status={postojeca.status} />}
    >
      {objavljena && (
        <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          Ocena je objavljena {postojeca.datumObjave && formatirajDatumIVreme(postojeca.datumObjave)} i clanovi tima je vide. Izmene su odmah vidljive.
        </p>
      )}
      <form
        noValidate
        onSubmit={(d: FormEvent) => {
          d.preventDefault();
          sacuvaj(false);
        }}
        className="space-y-4"
      >
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {kriterijumi.map((k, i) => (
            <li key={k.id} className="grid items-start gap-3 py-3 sm:grid-cols-[1fr_9rem]">
              <div>
                <p className="font-medium">
                  {i + 1}. {k.naziv}
                </p>
                {k.opis && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{k.opis}</p>}
              </div>
              <PoljeZaUnos
                oznaka={`Poeni (0–${k.maksPoena})`}
                type="number"
                inputMode="numeric"
                min={0}
                max={k.maksPoena}
                value={poeni[k.id] ?? ""}
                onChange={(d) => setPoeni({ ...poeni, [k.id]: d.target.value })}
                greska={greske[k.id]}
              />
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800/50" aria-live="polite">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ocenjeno {popunjeni.length}/{kriterijumi.length} kriterijuma
          </p>
          <p className="text-lg">
            Ukupno: <strong className="tabular-nums">{zbir}</strong>
            <span className="text-slate-500"> / {rubrika.podaci.ukupnoPoena}</span>
          </p>
        </div>

        {cuvanje.greska && <GreskaForme poruka={cuvanje.greska.message} />}
        {objavljena && !sviPopunjeni && <GreskaForme poruka="Objavljena ocena mora imati poene za sve kriterijume." />}
        <div className="flex flex-wrap gap-2">
          <Dugme type="submit" varijanta={objavljena ? "primarno" : "sekundarno"} ucitava={cuvanje.salje} disabled={popunjeni.length === 0 || (objavljena && !sviPopunjeni)}>
            {objavljena ? "Sacuvaj izmene" : "Sacuvaj nacrt"}
          </Dugme>
          {!objavljena && (
            <Dugme onClick={() => sacuvaj(true)} disabled={!sviPopunjeni || cuvanje.salje} title={sviPopunjeni ? undefined : "Unesite poene za sve kriterijume"}>
              Sacuvaj i objavi
            </Dugme>
          )}
          {postojeca && !objavljena && (
            <Dugme varijanta="tiho" onClick={() => { brisanje.ponistiGresku(); setPotvrdaBrisanja(true); }}>
              Obrisi nacrt
            </Dugme>
          )}
        </div>
      </form>

      <ModalPotvrde
        otvoren={potvrdaBrisanja}
        naslov="Brisanje nacrta ocene"
        tekstPotvrde="Obrisi nacrt"
        naPotvrdu={obrisi}
        naOtkazivanje={() => setPotvrdaBrisanja(false)}
        salje={brisanje.salje}
      >
        <p>Obrisati sacuvane poene ovog tima? Tim tada ponovo nema ocenu.</p>
        {brisanje.greska && <div className="mt-3"><PorukaOGresci greska={brisanje.greska} /></div>}
      </ModalPotvrde>
    </Kartica>
  );
}
