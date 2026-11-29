import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, uspeh } from "@/odgovori";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string; nastavnikId: string }> };

// Predmet ne sme ostati bez nastavnika.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const parametri = await params;
  const predmetId = procitajId(parametri.id);
  const nastavnikId = procitajId(parametri.nastavnikId);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");

  const kljuc = { predmetId_nastavnikId: { predmetId, nastavnikId } };
  if (!(await prisma.predmetNastavnik.findUnique({ where: kljuc }))) {
    throw new GreskaApi("NIJE_PRONADJENO", "Nastavnik ne predaje ovaj predmet.");
  }
  if ((await prisma.predmetNastavnik.count({ where: { predmetId } })) === 1) {
    throw new GreskaApi("KONFLIKT", "Predmet mora imati bar jednog nastavnika. Prvo dodajte drugog nastavnika.");
  }

  await prisma.predmetNastavnik.delete({ where: kljuc });
  return uspeh({ poruka: "Nastavnik je uklonjen sa predmeta." });
});
