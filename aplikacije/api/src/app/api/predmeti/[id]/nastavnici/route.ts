import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { semaDodavanjaNastavnika } from "@/validacija/predmeti";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const predmetId = procitajId((await params).id);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");
  const { nastavnikId } = await procitajTelo(zahtev, semaDodavanjaNastavnika);

  const nastavnik = await prisma.korisnik.findUnique({ where: { id: nastavnikId } });
  if (!nastavnik || nastavnik.uloga !== "NASTAVNIK" || !nastavnik.aktivan) {
    throw new GreskaApi("NEISPRAVNI_PODACI", "Izabrani korisnik nije aktivan nastavnik.");
  }
  const vecPredaje = await prisma.predmetNastavnik.findUnique({
    where: { predmetId_nastavnikId: { predmetId, nastavnikId } },
  });
  if (vecPredaje) {
    throw new GreskaApi("KONFLIKT", "Nastavnik vec predaje ovaj predmet.");
  }

  const veza = await prisma.predmetNastavnik.create({
    data: { predmetId, nastavnikId },
    select: { nastavnik: { select: osnovniPodaciKorisnika } },
  });
  return uspeh(veza.nastavnik, 201);
});
