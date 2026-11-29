// Jedinstven format svih odgovora API-ja:
//   uspeh:  { uspeh: true, podaci }
//   greska: { uspeh: false, greska: { kod, poruka, detalji? } }
import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { Prisma } from "./generisano/prisma/client";
import "./validacija/porukeGresaka";

export type KodGreske =
  | "NEAUTORIZOVAN"
  | "ZABRANJENO"
  | "NALOG_DEAKTIVIRAN"
  | "NIJE_PRONADJENO"
  | "KONFLIKT"
  | "NEISPRAVNI_PODACI"
  | "GRESKA_GITHUB"
  | "INTERNA_GRESKA";

const statusZaKod: Record<KodGreske, number> = {
  NEAUTORIZOVAN: 401,
  ZABRANJENO: 403,
  NALOG_DEAKTIVIRAN: 403,
  NIJE_PRONADJENO: 404,
  KONFLIKT: 409,
  NEISPRAVNI_PODACI: 422,
  GRESKA_GITHUB: 502,
  INTERNA_GRESKA: 500,
};

// Greska koju route handleri bacaju kada zele da vrate odredjen kod greske.
export class GreskaApi extends Error {
  constructor(
    public readonly kod: KodGreske,
    poruka: string,
    public readonly detalji?: unknown,
  ) {
    super(poruka);
  }
}

// BigInt (npr. githubId) JSON ne podrzava, pa ga saljemo kao tekst.
const zameniBigInt = (_kljuc: string, vrednost: unknown) =>
  typeof vrednost === "bigint" ? vrednost.toString() : vrednost;

export function uspeh<T>(podaci: T, status = 200) {
  return new NextResponse(JSON.stringify({ uspeh: true, podaci }, zameniBigInt), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function greska(kod: KodGreske, poruka: string, detalji?: unknown) {
  return NextResponse.json(
    { uspeh: false, greska: { kod, poruka, ...(detalji !== undefined && { detalji }) } },
    { status: statusZaKod[kod] },
  );
}

function pretvoriUOdgovor(izuzetak: unknown) {
  if (izuzetak instanceof GreskaApi) {
    return greska(izuzetak.kod, izuzetak.message, izuzetak.detalji);
  }
  if (izuzetak instanceof ZodError) {
    const { formErrors, fieldErrors } = z.flattenError(izuzetak);
    return greska("NEISPRAVNI_PODACI", "Poslati podaci nisu ispravni.", {
      opste: formErrors,
      poPoljima: fieldErrors,
    });
  }
  if (izuzetak instanceof Prisma.PrismaClientKnownRequestError) {
    switch (izuzetak.code) {
      case "P2002":
        return greska("KONFLIKT", "Zapis sa ovim vrednostima vec postoji.");
      case "P2003":
        return greska("KONFLIKT", "Zapis je povezan sa drugim podacima i ne moze se izmeniti ili obrisati.");
      case "P2025":
        return greska("NIJE_PRONADJENO", "Trazeni zapis ne postoji.");
    }
  }
  console.error(izuzetak);
  return greska("INTERNA_GRESKA", "Doslo je do neocekivane greske na serveru.");
}

// Omotac za route handlere: svaka bacena greska postaje JSON odgovor u istom formatu.
export function obradiZahtev<K>(obrada: (zahtev: Request, kontekst: K) => Promise<Response>) {
  return async (zahtev: Request, kontekst: K) => {
    try {
      return await obrada(zahtev, kontekst);
    } catch (izuzetak) {
      return pretvoriUOdgovor(izuzetak);
    }
  };
}

// Cita JSON telo zahteva i proverava ga Zod semom.
export async function procitajTelo<S extends z.ZodType>(zahtev: Request, sema: S): Promise<z.infer<S>> {
  let telo: unknown;
  try {
    telo = await zahtev.json();
  } catch {
    throw new GreskaApi("NEISPRAVNI_PODACI", "Telo zahteva mora biti ispravan JSON.");
  }
  return sema.parse(telo);
}
