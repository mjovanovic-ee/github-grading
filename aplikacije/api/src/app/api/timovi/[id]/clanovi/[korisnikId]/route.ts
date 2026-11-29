import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, uspeh } from "@/odgovori";
import { proveriDaStudentMozeDaMenja, ucitajTim } from "@/prava/timovi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string; korisnikId: string }> };

// Student moze da napusti tim, a autor da ukloni druge clanove; nastavnik uklanja bilo koga osim autora.
// Autor ne moze biti uklonjen (tim bi ostao bez autora) - umesto toga se brise ceo tim.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const parametri = await params;
  const timId = procitajId(parametri.id);
  const korisnikId = procitajId(parametri.korisnikId);
  const { tim, upravljac, autor } = await ucitajTim(timId, korisnik);

  if (!tim.clanovi.some((c) => c.korisnikId === korisnikId)) {
    throw new GreskaApi("NIJE_PRONADJENO", "Korisnik nije clan ovog tima.");
  }
  if (korisnikId === tim.kreiraoId) {
    throw new GreskaApi("KONFLIKT", "Autor ne moze napustiti tim niti biti uklonjen; umesto toga obrisite tim.");
  }
  if (!upravljac && !autor && korisnikId !== korisnik.id) {
    throw new GreskaApi("ZABRANJENO", "Druge clanove moze ukloniti samo autor tima.");
  }
  proveriDaStudentMozeDaMenja(tim, upravljac);

  await prisma.clanTima.delete({ where: { timId_korisnikId: { timId, korisnikId } } });
  return uspeh({ poruka: korisnikId === korisnik.id ? "Napustili ste tim." : "Clan je uklonjen iz tima." });
});
