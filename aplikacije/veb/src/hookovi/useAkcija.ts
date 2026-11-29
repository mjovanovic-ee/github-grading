"use client";

import { useCallback, useState } from "react";
import { GreskaApi, pozovi } from "@/api/klijent";

type Metod = "POST" | "PUT" | "PATCH" | "DELETE";

// Izvrsava izmenu na API-ju (POST/PUT/PATCH/DELETE) i prati stanje slanja i gresku.
export function useAkcija<T = unknown>() {
  const [salje, setSalje] = useState(false);
  const [greska, setGreska] = useState<GreskaApi | null>(null);

  const izvrsi = useCallback(async (metod: Metod, putanja: string, telo?: unknown): Promise<T | null> => {
    setSalje(true);
    setGreska(null);
    try {
      return await pozovi<T>(putanja, { metod, telo });
    } catch (izuzetak) {
      setGreska(izuzetak instanceof GreskaApi ? izuzetak : new GreskaApi("INTERNA_GRESKA", String(izuzetak), 0));
      return null;
    } finally {
      setSalje(false);
    }
  }, []);

  return { izvrsi, salje, greska, ponistiGresku: () => setGreska(null) };
}
