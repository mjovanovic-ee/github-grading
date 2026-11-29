"use client";

import { useEffect, useState } from "react";

// Vraca vrednost tek kada korisnik prestane da kuca `kasnjenjeMs` milisekundi (pretraga bez zahteva na svaki taster).
export function useOdlozenaVrednost<T>(vrednost: T, kasnjenjeMs = 300) {
  const [odlozena, setOdlozena] = useState(vrednost);
  useEffect(() => {
    const tajmer = setTimeout(() => setOdlozena(vrednost), kasnjenjeMs);
    return () => clearTimeout(tajmer);
  }, [vrednost, kasnjenjeMs]);
  return odlozena;
}
