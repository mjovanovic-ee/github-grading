"use client";

import { useEffect, useState } from "react";

const SEKUNDA = 1000;
const MINUT = 60 * SEKUNDA;
const SAT = 60 * MINUT;
const DAN = 24 * SAT;

// Preostalo vreme do roka, osvezava se svake sekunde.
export function useOdbrojavanje(rok: string | Date | null) {
  const [sada, setSada] = useState(() => Date.now());

  useEffect(() => {
    if (!rok) return;
    const tajmer = setInterval(() => setSada(Date.now()), SEKUNDA);
    return () => clearInterval(tajmer);
  }, [rok]);

  if (!rok) return null;
  const preostalo = new Date(rok).getTime() - sada;
  const apsolutno = Math.abs(preostalo);
  return {
    istekao: preostalo <= 0,
    blizu: preostalo > 0 && preostalo < 3 * DAN, // manje od 3 dana
    dani: Math.floor(apsolutno / DAN),
    sati: Math.floor((apsolutno % DAN) / SAT),
    minuti: Math.floor((apsolutno % SAT) / MINUT),
    sekunde: Math.floor((apsolutno % MINUT) / SEKUNDA),
  };
}
