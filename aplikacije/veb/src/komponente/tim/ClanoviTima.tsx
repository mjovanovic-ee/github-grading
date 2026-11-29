"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dugme } from "@/komponente/Dugme";
import { Kartica } from "@/komponente/Kartica";
import { ModalPotvrde } from "@/komponente/ModalPotvrde";
import { ModalniProzor } from "@/komponente/ModalniProzor";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { PorukaOGresci } from "@/komponente/PorukaOGresci";
import { useAkcija } from "@/hookovi/useAkcija";
import { useOdlozenaVrednost } from "@/hookovi/useOdlozenaVrednost";
import { usePodaci } from "@/hookovi/usePodaci";
import { useObavestenja } from "@/kontekst/Obavestenja";
import type { Korisnik, OsnovniKorisnik, Stranica, Tim } from "@/tipovi/api";

type Svojstva = { tim: Tim; korisnik: Korisnik; upravljac: boolean; naPromenu: () => void };
type Potvrda = { vrsta: "uklanjanje"; clan: OsnovniKorisnik } | { vrsta: "brisanje" } | null;

const punoIme = (k: OsnovniKorisnik) => `${k.ime} ${k.prezime}`;

export function ClanoviTima({ tim, korisnik, upravljac, naPromenu }: Svojstva) {
  const router = useRouter();
  const obavesti = useObavestenja();
  const akcija = useAkcija();
  const [potvrda, setPotvrda] = useState<Potvrda>(null);
  const [dodavanje, setDodavanje] = useState(false);
  const zadatak = tim.zadatak!;

  // Ista pravila kao na API-ju: studenti ne menjaju tim posle roka ni kada je ocenjen.
  const jeAutor = tim.kreirao.id === korisnik.id;
  const studentSmeDaMenja = new Date(zadatak.rok).getTime() > Date.now() && !tim.ocena;
  const smeDaMenja = upravljac || studentSmeDaMenja;
  const imaMesta = tim.clanovi.length < zadatak.maksVelicinaTima;
  const smeDaBrise = upravljac ? !tim.ocena : jeAutor && !tim.repozitorijum && studentSmeDaMenja;

  const potvrdi = async () => {
    if (!potvrda) return;
    if (potvrda.vrsta === "brisanje") {
      if (await akcija.izvrsi("DELETE", `/api/timovi/${tim.id}`)) {
        obavesti("uspeh", `Tim "${tim.naziv}" je obrisan.`);
        router.replace(`/zadaci/${zadatak.id}`);
      }
      return;
    }
    const napusta = potvrda.clan.id === korisnik.id;
    if (await akcija.izvrsi("DELETE", `/api/timovi/${tim.id}/clanovi/${potvrda.clan.id}`)) {
      obavesti("uspeh", napusta ? "Napustili ste tim." : `${punoIme(potvrda.clan)} je uklonjen/a iz tima.`);
      setPotvrda(null);
      if (napusta) router.replace("/panel");
      else naPromenu();
    }
  };

  return (
    <Kartica
      naslov={`Clanovi (${tim.clanovi.length}/${zadatak.maksVelicinaTima})`}
      akcije={
        smeDaMenja &&
        imaMesta && (
          <Dugme velicina="malo" varijanta="sekundarno" onClick={() => setDodavanje(true)}>
            Dodaj clana
          </Dugme>
        )
      }
    >
      <ul className="divide-y divide-slate-200 dark:divide-slate-800">
        {tim.clanovi.map(({ korisnik: clan }) => {
          const autor = clan.id === tim.kreirao.id;
          const sebe = clan.id === korisnik.id;
          // Autor ne moze napustiti tim niti biti uklonjen; ostale uklanja autor ili nastavnik, a svako moze da napusti tim.
          const mozeUkloniti = smeDaMenja && !autor && (upravljac || jeAutor || sebe);
          return (
            <li key={clan.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {punoIme(clan)}
                  {autor && <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">autor</span>}
                  {sebe && <span className="ml-1 text-xs text-slate-500">(vi)</span>}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {clan.email} ·{" "}
                  {clan.githubKorisnickoIme ? (
                    <a href={`https://github.com/${clan.githubKorisnickoIme}`} target="_blank" rel="noreferrer" className="hover:underline">
                      @{clan.githubKorisnickoIme}
                    </a>
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400">nema GitHub ime</span>
                  )}
                </p>
              </div>
              {mozeUkloniti && (
                <Dugme velicina="malo" varijanta="tiho" onClick={() => { akcija.ponistiGresku(); setPotvrda({ vrsta: "uklanjanje", clan }); }}>
                  {sebe ? "Napusti tim" : "Ukloni"}
                </Dugme>
              )}
            </li>
          );
        })}
      </ul>
      {!upravljac && !studentSmeDaMenja && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {tim.ocena ? "Tim je ocenjen" : "Rok zadatka je istekao"}, pa clanove moze menjati samo nastavnik.
        </p>
      )}
      {smeDaBrise && (
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Dugme velicina="malo" varijanta="opasno" onClick={() => { akcija.ponistiGresku(); setPotvrda({ vrsta: "brisanje" }); }}>
            Obrisi tim
          </Dugme>
        </div>
      )}

      <ModalPotvrde
        otvoren={potvrda !== null}
        naslov={potvrda?.vrsta === "brisanje" ? "Brisanje tima" : potvrda?.clan.id === korisnik.id ? "Napustanje tima" : "Uklanjanje clana"}
        tekstPotvrde={potvrda?.vrsta === "brisanje" ? "Obrisi tim" : potvrda?.clan.id === korisnik.id ? "Napusti" : "Ukloni"}
        naPotvrdu={potvrdi}
        naOtkazivanje={() => setPotvrda(null)}
        salje={akcija.salje}
      >
        <p>
          {potvrda?.vrsta === "brisanje"
            ? `Obrisati tim "${tim.naziv}" zajedno sa repozitorijumom, metrikama i komentarima?`
            : potvrda?.clan.id === korisnik.id
              ? `Napustiti tim "${tim.naziv}"? Posle toga mozete napraviti novi tim ili se pridruziti drugom.`
              : `Ukloniti ${potvrda ? punoIme(potvrda.clan) : ""} iz tima?`}
        </p>
        {akcija.greska && <div className="mt-3"><PorukaOGresci greska={akcija.greska} /></div>}
      </ModalPotvrde>

      <ModalniProzor otvoren={dodavanje} naZatvaranje={() => setDodavanje(false)} naslov="Dodavanje clana tima">
        <DodavanjeClana tim={tim} naDodavanje={() => { setDodavanje(false); naPromenu(); }} />
      </ModalniProzor>
    </Kartica>
  );
}

function DodavanjeClana({ tim, naDodavanje }: { tim: Tim; naDodavanje: () => void }) {
  const obavesti = useObavestenja();
  const akcija = useAkcija();
  const [pretraga, setPretraga] = useState("");
  const [dodaje, setDodaje] = useState<number | null>(null);
  const odlozena = useOdlozenaVrednost(pretraga.trim());
  const { podaci } = usePodaci<Stranica<OsnovniKorisnik>>(`/api/zadaci/${tim.zadatakId}/slobodni-studenti`, { pretraga: odlozena, poStranici: 8 });

  const dodaj = async (student: OsnovniKorisnik) => {
    setDodaje(student.id);
    const rezultat = await akcija.izvrsi("POST", `/api/timovi/${tim.id}/clanovi`, { korisnikId: student.id });
    setDodaje(null);
    if (rezultat) {
      obavesti("uspeh", `${punoIme(student)} je dodat/a u tim.`);
      naDodavanje();
    }
  };

  return (
    <div className="space-y-3">
      {akcija.greska && <PorukaOGresci greska={akcija.greska} />}
      <PoljeZaUnos oznaka="Pretraga" type="search" placeholder="Ime, prezime ili email" value={pretraga} onChange={(d) => setPretraga(d.target.value)} />
      <ul className="max-h-72 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        {podaci && podaci.stavke.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">Nema slobodnih studenata.</li>}
        {podaci?.stavke.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{punoIme(s)}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{s.email}</p>
            </div>
            <Dugme velicina="malo" varijanta="sekundarno" ucitava={dodaje === s.id} onClick={() => dodaj(s)}>
              Dodaj
            </Dugme>
          </li>
        ))}
      </ul>
    </div>
  );
}
