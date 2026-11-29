import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { prikaziOcenu } from "@/ocene/prikaz";
import { GreskaApi, obradiZahtev, uspeh } from "@/odgovori";
import { ucitajTim, zahtevajUpravljaca } from "@/prava/timovi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Objava je moguca kada su ocenjeni svi kriterijumi rubrike; posle objave studenti vide ocenu.
export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const timId = procitajId((await params).id);
  const { tim, upravljac } = await ucitajTim(timId, korisnik);
  zahtevajUpravljaca(upravljac);

  const ocena = await prikaziOcenu(timId, tim.zadatakId);
  if (!ocena) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim nema ocenu.");
  }
  if (ocena.status === "OBJAVLJENA") {
    throw new GreskaApi("KONFLIKT", "Ocena je vec objavljena.");
  }
  if (ocena.neocenjeniKriterijumi.length > 0) {
    throw new GreskaApi(
      "KONFLIKT",
      `Pre objave ocenite sve kriterijume. Neocenjeni: ${ocena.neocenjeniKriterijumi.map((k) => k.naziv).join(", ")}.`,
    );
  }

  await prisma.ocena.update({ where: { timId }, data: { status: "OBJAVLJENA", datumObjave: new Date() } });
  return uspeh(await prikaziOcenu(timId, tim.zadatakId));
});
