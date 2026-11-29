import type { PrijavljeniKorisnik } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi } from "@/odgovori";

// "ucesnik": admin, nastavnik predmeta ili upisan student (citanje).
// "upravljanje": admin ili nastavnik predmeta (izmene).
export type NivoPristupa = "ucesnik" | "upravljanje";

// Admin ili nastavnik koji predaje predmet.
export async function jeUpravljacPredmeta(predmetId: number, korisnik: PrijavljeniKorisnik) {
  if (korisnik.uloga === "ADMIN") {
    return true;
  }
  if (korisnik.uloga !== "NASTAVNIK") {
    return false;
  }
  const veza = await prisma.predmetNastavnik.findUnique({
    where: { predmetId_nastavnikId: { predmetId, nastavnikId: korisnik.id } },
  });
  return veza !== null;
}

export async function jeUpisanNaPredmet(predmetId: number, studentId: number) {
  const upis = await prisma.upisNaPredmet.findUnique({ where: { predmetId_studentId: { predmetId, studentId } } });
  return upis !== null;
}

export async function proveriPristupPredmetu(predmetId: number, korisnik: PrijavljeniKorisnik, nivo: NivoPristupa) {
  const predmet = await prisma.predmet.findUnique({ where: { id: predmetId } });
  if (!predmet) {
    throw new GreskaApi("NIJE_PRONADJENO", "Predmet ne postoji.");
  }

  const imaPristup =
    (await jeUpravljacPredmeta(predmetId, korisnik)) ||
    (nivo === "ucesnik" && korisnik.uloga === "STUDENT" && (await jeUpisanNaPredmet(predmetId, korisnik.id)));
  if (!imaPristup) {
    throw new GreskaApi("ZABRANJENO", "Nemate pristup ovom predmetu.");
  }
  return predmet;
}

// Ucitava zadatak i proverava pristup njegovom predmetu.
export async function proveriPristupZadatku(zadatakId: number, korisnik: PrijavljeniKorisnik, nivo: NivoPristupa) {
  const zadatak = await prisma.zadatak.findUnique({ where: { id: zadatakId } });
  if (!zadatak) {
    throw new GreskaApi("NIJE_PRONADJENO", "Zadatak ne postoji.");
  }
  await proveriPristupPredmetu(zadatak.predmetId, korisnik, nivo);
  return zadatak;
}
