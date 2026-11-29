"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { KOLACIC_TEME } from "./kolacicTeme";

export type NazivTeme = "svetla" | "tamna";

// Izbor teme se cuva u kolacicu, pa ga server cita i odmah postavlja klasu na <html> (bez "bljeska").
const GODINA_U_SEKUNDAMA = 60 * 60 * 24 * 365;

type VrednostKonteksta = { tema: NazivTeme; prebaci: () => void };
const KontekstTeme = createContext<VrednostKonteksta | null>(null);

// Trenutna tema: izbor sa prekidaca (klasa na <html>) ili podesavanje sistema.
function procitajTemu(): NazivTeme {
  const klase = document.documentElement.classList;
  if (klase.contains("tamna")) return "tamna";
  if (klase.contains("svetla")) return "svetla";
  return matchMedia("(prefers-color-scheme: dark)").matches ? "tamna" : "svetla";
}

export function TemaProvajder({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<NazivTeme>("svetla");

  useEffect(() => {
    setTema(procitajTemu());
    // Dok korisnik ne izabere temu, ikonica prekidaca prati promenu podesavanja sistema.
    const sistem = matchMedia("(prefers-color-scheme: dark)");
    const naPromenu = () => setTema(procitajTemu());
    sistem.addEventListener("change", naPromenu);
    return () => sistem.removeEventListener("change", naPromenu);
  }, []);

  const prebaci = useCallback(() => {
    const nova: NazivTeme = procitajTemu() === "tamna" ? "svetla" : "tamna";
    document.documentElement.classList.remove("svetla", "tamna");
    document.documentElement.classList.add(nova);
    document.cookie = `${KOLACIC_TEME}=${nova}; path=/; max-age=${GODINA_U_SEKUNDAMA}; SameSite=Lax`;
    setTema(nova);
  }, []);

  return <KontekstTeme.Provider value={{ tema, prebaci }}>{children}</KontekstTeme.Provider>;
}

export function useTema() {
  const vrednost = useContext(KontekstTeme);
  if (!vrednost) throw new Error("useTema mora biti unutar TemaProvajder.");
  return vrednost;
}
