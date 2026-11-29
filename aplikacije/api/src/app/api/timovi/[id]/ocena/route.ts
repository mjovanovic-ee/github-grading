import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { prikaziOcenu } from "@/ocene/prikaz";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { ucitajTim, zahtevajUpravljaca } from "@/prava/timovi";
import { semaOcene } from "@/validacija/ocene";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Nastavnik vidi i nacrt; clanovi tima samo objavljenu ocenu.
export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const timId = procitajId((await params).id);
  const { tim, upravljac } = await ucitajTim(timId, korisnik);

  const ocena = await prikaziOcenu(timId, tim.zadatakId);
  if (!ocena || (!upravljac && ocena.status !== "OBJAVLJENA")) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim jos nema objavljenu ocenu.");
  }
  return uspeh(ocena);
});

// Kreira ili menja ocenu; poslate stavke zamenjuju prethodne. Nacrt moze biti delimican,
// a objavljena ocena mora i posle izmene da sadrzi sve kriterijume (ostaje objavljena).
export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const timId = procitajId((await params).id);
  const { tim, upravljac } = await ucitajTim(timId, korisnik);
  zahtevajUpravljaca(upravljac);
  if (tim.repozitorijum?.statusPrijave !== "ODOBRENA") {
    throw new GreskaApi("KONFLIKT", "Tim se moze oceniti tek kada mu je repozitorijum odobren.");
  }
  const { stavke } = await procitajTelo(zahtev, semaOcene);

  const kriterijumi = await prisma.kriterijumRubrike.findMany({ where: { zadatakId: tim.zadatakId } });
  const poId = new Map(kriterijumi.map((k) => [k.id, k]));
  const greske: Record<string, string> = {};
  for (const [indeks, stavka] of stavke.entries()) {
    const kriterijum = poId.get(stavka.kriterijumId);
    if (!kriterijum) {
      greske[`stavke.${indeks}.kriterijumId`] = "Kriterijum ne pripada rubrici ovog zadatka.";
    } else if (stavka.poeni > kriterijum.maksPoena) {
      greske[`stavke.${indeks}.poeni`] = `Najvise ${kriterijum.maksPoena} poena za kriterijum "${kriterijum.naziv}".`;
    }
  }
  if (Object.keys(greske).length > 0) {
    throw new GreskaApi("NEISPRAVNI_PODACI", "Poslati podaci nisu ispravni.", { opste: [], poPoljima: greske });
  }

  const postojeca = await prisma.ocena.findUnique({ where: { timId } });
  if (postojeca?.status === "OBJAVLJENA" && stavke.length < kriterijumi.length) {
    throw new GreskaApi("KONFLIKT", "Objavljena ocena mora sadrzati poene za sve kriterijume rubrike.");
  }

  const ukupnoPoena = stavke.reduce((zbir, s) => zbir + s.poeni, 0);
  await prisma.$transaction(async (tx) => {
    const ocena = await tx.ocena.upsert({
      where: { timId },
      create: { timId, ocenioId: korisnik.id, ukupnoPoena },
      update: { ocenioId: korisnik.id, ukupnoPoena },
    });
    await tx.stavkaOcene.deleteMany({ where: { ocenaId: ocena.id } });
    await tx.stavkaOcene.createMany({ data: stavke.map((s) => ({ ...s, ocenaId: ocena.id })) });
  });
  return uspeh(await prikaziOcenu(timId, tim.zadatakId), postojeca ? 200 : 201);
});

export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const timId = procitajId((await params).id);
  const { upravljac } = await ucitajTim(timId, korisnik);
  zahtevajUpravljaca(upravljac);

  const ocena = await prisma.ocena.findUnique({ where: { timId } });
  if (!ocena) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim nema ocenu.");
  }
  if (ocena.status === "OBJAVLJENA") {
    throw new GreskaApi("KONFLIKT", "Objavljena ocena se ne moze obrisati.");
  }
  await prisma.ocena.delete({ where: { timId } });
  return uspeh({ poruka: "Nacrt ocene je obrisan." });
});
