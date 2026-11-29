import type { PrijavljeniKorisnik } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi } from "@/odgovori";
import { ucitajTim } from "./timovi";

// Pristup repozitorijumu imaju clanovi tima i nastavnik predmeta (isto kao za tim).
export async function ucitajRepozitorijum(repozitorijumId: number, korisnik: PrijavljeniKorisnik) {
  const repozitorijum = await prisma.repozitorijum.findUnique({ where: { id: repozitorijumId } });
  if (!repozitorijum) {
    throw new GreskaApi("NIJE_PRONADJENO", "Repozitorijum ne postoji.");
  }
  const { tim, upravljac } = await ucitajTim(repozitorijum.timId, korisnik);
  return { repozitorijum, tim, upravljac };
}
