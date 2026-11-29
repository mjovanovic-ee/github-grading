"use client";

import Link from "next/link";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { Dugme } from "./Dugme";
import { PrekidacTeme } from "./PrekidacTeme";

export function JavnoZaglavlje() {
  const { korisnik, ucitava } = useAutentifikacija();

  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <nav className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="font-semibold text-indigo-600 dark:text-indigo-400">
          Ocenjivanje projekata
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {/* Dok se proverava postojeca prijava, dugmad se ne prikazuju (da ne "preskoce"). */}
          {!ucitava &&
            (korisnik ? (
              <Dugme href="/panel" velicina="malo">
                Idi na panel
              </Dugme>
            ) : (
              <>
                <Dugme href="/prijava" varijanta="tiho" velicina="malo">
                  Prijava
                </Dugme>
                <Dugme href="/registracija" velicina="malo">
                  Registracija
                </Dugme>
              </>
            ))}
          <PrekidacTeme />
        </div>
      </nav>
    </header>
  );
}
