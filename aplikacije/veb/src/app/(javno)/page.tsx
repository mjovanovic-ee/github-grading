import { Dugme } from "@/komponente/Dugme";
import { Kartica } from "@/komponente/Kartica";

const koraci = [
  {
    naslov: "Tim prijavljuje repozitorijum",
    opis: "Studenti formiraju tim za zadatak i prijavljuju javni GitHub repozitorijum projekta.",
  },
  {
    naslov: "Nastavnik odobrava prijavu",
    opis: "Nastavnik pregleda prijavu i odobrava je ili vraca timu uz obrazlozenje.",
  },
  {
    naslov: "Sistem prikuplja metrike",
    opis: "Preko GitHub API-ja se povlace komitovi, pull zahtevi i tiketi svakog clana tima.",
  },
  {
    naslov: "Ocena po rubrici",
    opis: "Nastavnik ocenjuje projekat po kriterijumima zadatka, ostavlja komentare i objavljuje ocenu.",
  },
];

const uloge = [
  {
    naziv: "Student",
    stavke: ["Pravi tim i bira saigrace", "Prijavljuje repozitorijum projekta", "Prati doprinos clanova i rok", "Vidi objavljenu ocenu i komentare"],
  },
  {
    naziv: "Nastavnik",
    stavke: ["Vodi predmete, zadatke i rubrike", "Upisuje studente i pregleda prijave", "Analizira doprinos svakog clana", "Ocenjuje timove i komentarise"],
  },
  {
    naziv: "Administrator",
    stavke: ["Upravlja korisnicima i ulogama", "Deaktivira naloge", "Ima pristup svim predmetima"],
  },
];

export default function Pocetna() {
  return (
    <div className="space-y-16 py-6">
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">GitHub integracija</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Pregled i ocenjivanje studentskih projekata
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Jedno mesto za timske projekte: od prijave repozitorijuma, preko metrika doprinosa svakog clana,
          do ocene po rubrici i povratne informacije nastavnika.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Dugme href="/registracija">Napravi nalog</Dugme>
          <Dugme href="/prijava" varijanta="sekundarno">
            Prijavi se
          </Dugme>
        </div>
      </section>

      <section aria-labelledby="kako-radi">
        <h2 id="kako-radi" className="text-xl font-semibold">
          Kako radi
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {koraci.map((korak, indeks) => (
            <li key={korak.naslov}>
              <Kartica className="h-full">
                <span className="flex size-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {indeks + 1}
                </span>
                <h3 className="mt-3 font-semibold">{korak.naslov}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{korak.opis}</p>
              </Kartica>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="uloge">
        <h2 id="uloge" className="text-xl font-semibold">
          Sta svaka uloga moze
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {uloge.map((uloga) => (
            <Kartica key={uloga.naziv} naslov={uloga.naziv} className="h-full">
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {uloga.stavke.map((stavka) => (
                  <li key={stavka} className="flex gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400" aria-hidden>
                      ✓
                    </span>
                    {stavka}
                  </li>
                ))}
              </ul>
            </Kartica>
          ))}
        </div>
      </section>
    </div>
  );
}
