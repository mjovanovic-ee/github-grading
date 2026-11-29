import type { DetaljiGreske, KodGreske } from "@/tipovi/api";

const ADRESA_API = process.env.NEXT_PUBLIC_ADRESA_API ?? "http://localhost:4001";
const KLJUC_TOKENA = "token";

// Greska koju vraca API ({ uspeh: false, greska }) ili greska mreze.
export class GreskaApi extends Error {
  constructor(
    public readonly kod: KodGreske,
    poruka: string,
    public readonly status: number,
    public readonly detalji?: DetaljiGreske,
  ) {
    super(poruka);
  }

  // Poruka za odredjeno polje forme, ako postoji (npr. "email").
  porukaZaPolje(polje: string) {
    const vrednost = this.detalji?.poPoljima?.[polje];
    return Array.isArray(vrednost) ? vrednost[0] : vrednost;
  }
}

// Token se cuva u sessionStorage-u (vazi dok je tab otvoren).
export const token = {
  procitaj: () => (typeof window === "undefined" ? null : sessionStorage.getItem(KLJUC_TOKENA)),
  sacuvaj: (vrednost: string) => sessionStorage.setItem(KLJUC_TOKENA, vrednost),
  obrisi: () => sessionStorage.removeItem(KLJUC_TOKENA),
};

// Javlja kontekstu prijave da je sesija istekla (API je vratio 401).
export const DOGADJAJ_ISTEKLA_SESIJA = "istekla-sesija";

type Opcije = {
  metod?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  telo?: unknown;
  parametri?: Record<string, string | number | undefined | null>;
};

export async function pozovi<T>(putanja: string, { metod = "GET", telo, parametri }: Opcije = {}): Promise<T> {
  const adresa = new URL(putanja, ADRESA_API);
  for (const [kljuc, vrednost] of Object.entries(parametri ?? {})) {
    if (vrednost !== undefined && vrednost !== null && vrednost !== "") {
      adresa.searchParams.set(kljuc, String(vrednost));
    }
  }

  const zaglavlja: Record<string, string> = {};
  const trenutniToken = token.procitaj();
  if (trenutniToken) zaglavlja.Authorization = `Bearer ${trenutniToken}`;
  if (telo !== undefined) zaglavlja["Content-Type"] = "application/json";

  let odgovor: Response;
  try {
    odgovor = await fetch(adresa, {
      method: metod,
      headers: zaglavlja,
      body: telo !== undefined ? JSON.stringify(telo) : undefined,
    });
  } catch {
    throw new GreskaApi("MREZA", "Server nije dostupan. Proverite da li je API pokrenut.", 0);
  }

  const sadrzaj = await odgovor.json().catch(() => null);
  if (!odgovor.ok || !sadrzaj?.uspeh) {
    const greska = sadrzaj?.greska ?? { kod: "INTERNA_GRESKA", poruka: "Neocekivan odgovor servera." };
    if (odgovor.status === 401 && trenutniToken) {
      token.obrisi();
      window.dispatchEvent(new Event(DOGADJAJ_ISTEKLA_SESIJA));
    }
    throw new GreskaApi(greska.kod, greska.poruka, odgovor.status, greska.detalji);
  }
  return sadrzaj.podaci as T;
}
