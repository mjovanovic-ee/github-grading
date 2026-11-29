"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import type { Uloga } from "@/tipovi/api";
import { Ucitavanje } from "./Ucitavanje";

// Prikazuje sadrzaj samo prijavljenom korisniku (i samo navedenim ulogama, ako su zadate);
// neprijavljenog salje na prijavu, uz povratak na trenutnu stranicu posle prijave.
export function ZasticenaOblast({ children, uloge }: { children: ReactNode; uloge?: Uloga[] }) {
  const { korisnik, ucitava, odjavljen } = useAutentifikacija();
  const router = useRouter();
  const putanja = usePathname();

  useEffect(() => {
    if (!ucitava && !korisnik) {
      router.replace(odjavljen ? "/prijava" : `/prijava?povratak=${encodeURIComponent(putanja)}`);
    }
  }, [ucitava, korisnik, odjavljen, router, putanja]);

  if (ucitava || !korisnik) {
    return <Ucitavanje tekst="Provera prijave..." />;
  }
  if (uloge && !uloge.includes(korisnik.uloga)) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-xl font-semibold">Nemate pristup ovoj stranici</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Stranica je dostupna samo za odredjene uloge.</p>
      </div>
    );
  }
  return <>{children}</>;
}
