import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { ucitajRepozitorijum } from "@/prava/repozitorijumi";
import { semaPregleda } from "@/validacija/repozitorijumi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Nastavnik predmeta odobrava ili odbija prijavljeni repozitorijum.
export const PATCH = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  const { upravljac } = await ucitajRepozitorijum(id, korisnik);
  if (!upravljac) {
    throw new GreskaApi("ZABRANJENO", "Samo nastavnik predmeta moze pregledati prijavu.");
  }
  const { statusPrijave, razlogOdbijanja } = await procitajTelo(zahtev, semaPregleda);

  const repozitorijum = await prisma.repozitorijum.update({
    where: { id },
    data: {
      statusPrijave,
      razlogOdbijanja: statusPrijave === "ODBIJENA" ? razlogOdbijanja : null,
      pregledaoId: korisnik.id,
      datumPregleda: new Date(),
    },
  });
  return uspeh(repozitorijum);
});
