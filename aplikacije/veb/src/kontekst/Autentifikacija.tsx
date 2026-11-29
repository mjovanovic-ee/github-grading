"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DOGADJAJ_ISTEKLA_SESIJA, pozovi, token } from "@/api/klijent";
import type { Korisnik, OdgovorPrijave } from "@/tipovi/api";

export type PodaciRegistracije = { email: string; lozinka: string; ime: string; prezime: string };

type VrednostKonteksta = {
  korisnik: Korisnik | null;
  ucitava: boolean; // proverava se postojeci token pri otvaranju stranice
  odjavljen: boolean; // korisnik se namerno odjavio (tada se posle prijave ne vraca na prethodnu stranicu)
  prijava: (email: string, lozinka: string) => Promise<Korisnik>;
  registracija: (podaci: PodaciRegistracije) => Promise<Korisnik>;
  odjava: () => Promise<void>;
  postaviKorisnika: (korisnik: Korisnik) => void; // posle izmene profila
};

const KontekstAutentifikacije = createContext<VrednostKonteksta | null>(null);

export function AutentifikacijaProvajder({ children }: { children: ReactNode }) {
  const [korisnik, setKorisnik] = useState<Korisnik | null>(null);
  const [ucitava, setUcitava] = useState(true);
  const [odjavljen, setOdjavljen] = useState(false);

  // Ako u tabu vec postoji token, ucitavamo prijavljenog korisnika.
  useEffect(() => {
    if (!token.procitaj()) {
      setUcitava(false);
      return;
    }
    pozovi<Korisnik>("/api/autentifikacija/ja")
      .then(setKorisnik)
      .catch(() => token.obrisi())
      .finally(() => setUcitava(false));
  }, []);

  // API je odbio token (istekla sesija ili deaktiviran nalog).
  useEffect(() => {
    const odjaviLokalno = () => setKorisnik(null);
    window.addEventListener(DOGADJAJ_ISTEKLA_SESIJA, odjaviLokalno);
    return () => window.removeEventListener(DOGADJAJ_ISTEKLA_SESIJA, odjaviLokalno);
  }, []);

  const zapamti = useCallback((odgovor: OdgovorPrijave) => {
    token.sacuvaj(odgovor.token);
    setOdjavljen(false);
    setKorisnik(odgovor.korisnik);
    return odgovor.korisnik;
  }, []);

  const prijava = useCallback(
    async (email: string, lozinka: string) =>
      zapamti(await pozovi<OdgovorPrijave>("/api/autentifikacija/prijava", { metod: "POST", telo: { email, lozinka } })),
    [zapamti],
  );

  const registracija = useCallback(
    async (podaci: PodaciRegistracije) =>
      zapamti(await pozovi<OdgovorPrijave>("/api/autentifikacija/registracija", { metod: "POST", telo: podaci })),
    [zapamti],
  );

  const odjava = useCallback(async () => {
    try {
      await pozovi("/api/autentifikacija/odjava", { metod: "POST" });
    } finally {
      token.obrisi();
      setOdjavljen(true);
      setKorisnik(null);
    }
  }, []);

  return (
    <KontekstAutentifikacije.Provider
      value={{ korisnik, ucitava, odjavljen, prijava, registracija, odjava, postaviKorisnika: setKorisnik }}
    >
      {children}
    </KontekstAutentifikacije.Provider>
  );
}

export function useAutentifikacija() {
  const vrednost = useContext(KontekstAutentifikacije);
  if (!vrednost) throw new Error("useAutentifikacija mora biti unutar AutentifikacijaProvajder.");
  return vrednost;
}
