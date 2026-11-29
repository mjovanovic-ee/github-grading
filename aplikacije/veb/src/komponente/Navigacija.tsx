"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { naziviUloga } from "@/tipovi/nazivi";
import { PrekidacTeme } from "./PrekidacTeme";

const stavke = [
  { putanja: "/panel", naziv: "Panel" },
  { putanja: "/predmeti", naziv: "Predmeti" },
  { putanja: "/admin/korisnici", naziv: "Korisnici", samoAdmin: true },
  { putanja: "/profil", naziv: "Profil" },
];

export function Navigacija() {
  const { korisnik, odjava } = useAutentifikacija();
  const putanja = usePathname();
  const router = useRouter();
  if (!korisnik) return null;

  const odjaviSe = async () => {
    await odjava();
    router.replace("/prijava");
  };

  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/panel" className="font-semibold text-indigo-600 dark:text-indigo-400">
          Ocenjivanje projekata
        </Link>
        <ul className="flex flex-wrap gap-1">
          {stavke
            .filter((stavka) => !stavka.samoAdmin || korisnik.uloga === "ADMIN")
            .map((stavka) => {
              const aktivna = putanja === stavka.putanja || putanja.startsWith(`${stavka.putanja}/`);
              return (
                <li key={stavka.putanja}>
                  <Link
                    href={stavka.putanja}
                    aria-current={aktivna ? "page" : undefined}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                      aktivna
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {stavka.naziv}
                  </Link>
                </li>
              );
            })}
        </ul>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-slate-600 dark:text-slate-300">
            {korisnik.ime} {korisnik.prezime}
            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {naziviUloga[korisnik.uloga]}
            </span>
          </span>
          <PrekidacTeme />
          <button
            type="button"
            onClick={odjaviSe}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Odjava
          </button>
        </div>
      </nav>
    </header>
  );
}
