import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { prikazZadatka } from "@/predmeti/prikaz";
import { semaZadatka } from "@/validacija/zadaci";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const predmetId = procitajId((await params).id);
  await proveriPristupPredmetu(predmetId, korisnik, "ucesnik");

  const zadaci = await prisma.zadatak.findMany({
    where: { predmetId },
    include: prikazZadatka,
    orderBy: { rok: "asc" },
  });
  return uspeh(zadaci);
});

export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const predmetId = procitajId((await params).id);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");
  const podaci = await procitajTelo(zahtev, semaZadatka);

  const zadatak = await prisma.zadatak.create({ data: { ...podaci, predmetId }, include: prikazZadatka });
  return uspeh(zadatak, 201);
});
