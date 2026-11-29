import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { proveriDaStudentMozeDaMenja, proveriNovogClana, proveriVelicinuTima, ucitajTim } from "@/prava/timovi";
import { prikazTima, sakrijNeobjavljenuOcenu } from "@/timovi/prikaz";
import { semaDodavanjaClana } from "@/validacija/timovi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Clanovi tima i nastavnik dodaju nove clanove; vraca azuriran tim.
export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const timId = procitajId((await params).id);
  const { tim, upravljac } = await ucitajTim(timId, korisnik);
  proveriDaStudentMozeDaMenja(tim, upravljac);
  const { korisnikId } = await procitajTelo(zahtev, semaDodavanjaClana);

  proveriVelicinuTima(tim.zadatak, tim.clanovi.length + 1);
  await proveriNovogClana(tim.zadatak, korisnikId);

  await prisma.clanTima.create({ data: { timId, korisnikId, zadatakId: tim.zadatakId } });
  const azuriran = await prisma.tim.findUniqueOrThrow({ where: { id: timId }, select: prikazTima });
  return uspeh(sakrijNeobjavljenuOcenu(azuriran, upravljac), 201);
});
