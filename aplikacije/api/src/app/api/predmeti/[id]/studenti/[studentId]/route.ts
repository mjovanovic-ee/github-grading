import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, uspeh } from "@/odgovori";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string; studentId: string }> };

// Student koji je clan tima na nekom zadatku predmeta ne moze biti ispisan dok se ne ukloni iz tima.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const parametri = await params;
  const predmetId = procitajId(parametri.id);
  const studentId = procitajId(parametri.studentId);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");

  const kljuc = { predmetId_studentId: { predmetId, studentId } };
  if (!(await prisma.upisNaPredmet.findUnique({ where: kljuc }))) {
    throw new GreskaApi("NIJE_PRONADJENO", "Student nije upisan na ovaj predmet.");
  }
  const clanstva = await prisma.clanTima.count({ where: { korisnikId: studentId, zadatak: { predmetId } } });
  if (clanstva > 0) {
    throw new GreskaApi("KONFLIKT", "Student je clan tima na ovom predmetu. Prvo ga uklonite iz tima.");
  }

  await prisma.upisNaPredmet.delete({ where: kljuc });
  return uspeh({ poruka: "Student je ispisan sa predmeta." });
});
