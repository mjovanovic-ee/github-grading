import type { PrijavljeniKorisnik } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Zadatak } from "@/generisano/prisma/client";
import { GreskaApi } from "@/odgovori";
import { jeUpisanNaPredmet, jeUpravljacPredmeta } from "./predmeti";

// Ucitava tim i odredjuje ulogu korisnika u odnosu na njega.
// Pristup imaju clanovi tima i upravljaci predmeta (nastavnik predmeta, admin).
export async function ucitajTim(timId: number, korisnik: PrijavljeniKorisnik) {
  const tim = await prisma.tim.findUnique({
    where: { id: timId },
    include: {
      zadatak: true,
      clanovi: { select: { korisnikId: true } },
      repozitorijum: { select: { id: true, statusPrijave: true } },
      ocena: { select: { id: true } },
    },
  });
  if (!tim) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim ne postoji.");
  }

  const upravljac = await jeUpravljacPredmeta(tim.zadatak.predmetId, korisnik);
  const clan = tim.clanovi.some((c) => c.korisnikId === korisnik.id);
  if (!upravljac && !clan) {
    throw new GreskaApi("ZABRANJENO", "Nemate pristup ovom timu.");
  }
  return { tim, upravljac, autor: tim.kreiraoId === korisnik.id };
}

export function rokIstekao(zadatak: Zadatak) {
  return zadatak.rok <= new Date();
}

// Studenti ne mogu menjati tim posle roka zadatka ni kada tim vec ima ocenu; nastavnik i admin mogu.
export function proveriDaStudentMozeDaMenja(
  tim: { zadatak: Zadatak; ocena: { id: number } | null },
  upravljac: boolean,
) {
  if (upravljac) {
    return;
  }
  if (rokIstekao(tim.zadatak)) {
    throw new GreskaApi("KONFLIKT", "Rok zadatka je istekao; tim moze menjati samo nastavnik.");
  }
  if (tim.ocena) {
    throw new GreskaApi("KONFLIKT", "Tim je ocenjen; clanove moze menjati samo nastavnik.");
  }
}

// Novi clan mora biti aktivan student upisan na predmet, bez tima na ovom zadatku.
export async function proveriNovogClana(zadatak: Zadatak, korisnikId: number) {
  const korisnik = await prisma.korisnik.findUnique({ where: { id: korisnikId } });
  if (!korisnik || korisnik.uloga !== "STUDENT" || !korisnik.aktivan) {
    throw new GreskaApi("NEISPRAVNI_PODACI", `Korisnik ${korisnikId} nije aktivan student.`);
  }
  if (!(await jeUpisanNaPredmet(zadatak.predmetId, korisnikId))) {
    throw new GreskaApi("NEISPRAVNI_PODACI", `${korisnik.ime} ${korisnik.prezime} nije upisan/a na predmet.`);
  }
  const clanstvo = await prisma.clanTima.findUnique({
    where: { zadatakId_korisnikId: { zadatakId: zadatak.id, korisnikId } },
  });
  if (clanstvo) {
    throw new GreskaApi("KONFLIKT", `${korisnik.ime} ${korisnik.prezime} vec ima tim na ovom zadatku.`);
  }
}

export function proveriVelicinuTima(zadatak: Zadatak, brojClanova: number) {
  if (brojClanova > zadatak.maksVelicinaTima) {
    throw new GreskaApi("KONFLIKT", `Tim moze imati najvise ${zadatak.maksVelicinaTima} clanova.`);
  }
}

export function zahtevajUpravljaca(upravljac: boolean, poruka = "Ovu akciju moze izvrsiti samo nastavnik predmeta.") {
  if (!upravljac) {
    throw new GreskaApi("ZABRANJENO", poruka);
  }
}
