import type { Prisma } from "@/generisano/prisma/client";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";

const clanovi = {
  select: { datumPridruzivanja: true, korisnik: { select: osnovniPodaciKorisnika } },
  orderBy: { datumPridruzivanja: "asc" },
} satisfies Prisma.Tim$clanoviArgs;

// Sta student vidi o tudjim timovima.
export const prikazTimaZaStudente = {
  id: true,
  naziv: true,
  clanovi,
} satisfies Prisma.TimSelect;

// Pun prikaz za clanove tima i nastavnike.
export const prikazTima = {
  id: true,
  naziv: true,
  zadatakId: true,
  datumKreiranja: true,
  kreirao: { select: osnovniPodaciKorisnika },
  clanovi,
  repozitorijum: {
    select: { id: true, adresa: true, statusPrijave: true, kasni: true, statusSinhronizacije: true },
  },
  ocena: { select: { status: true, ukupnoPoena: true } },
} satisfies Prisma.TimSelect;

// Student vidi ocenu svog tima tek kada je objavljena.
export function sakrijNeobjavljenuOcenu<T extends { ocena: { status: string } | null }>(tim: T, upravljac: boolean) {
  return upravljac || tim.ocena?.status === "OBJAVLJENA" ? tim : { ...tim, ocena: null };
}
