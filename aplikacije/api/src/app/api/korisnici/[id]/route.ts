import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { semaIzmeneKorisnika } from "@/validacija/korisnici";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  await zahtevajKorisnika(zahtev, "ADMIN");
  const korisnik = await prisma.korisnik.findUnique({ where: { id: procitajId((await params).id) } });
  if (!korisnik) {
    throw new GreskaApi("NIJE_PRONADJENO", "Korisnik ne postoji.");
  }
  return uspeh(korisnik);
});

// Admin menja ulogu i deaktivira/aktivira nalog. Deaktivacija odmah odjavljuje korisnika sa svih uredjaja.
export const PATCH = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik: admin } = await zahtevajKorisnika(zahtev, "ADMIN");
  const id = procitajId((await params).id);
  const izmene = await procitajTelo(zahtev, semaIzmeneKorisnika);

  if (id === admin.id) {
    throw new GreskaApi("KONFLIKT", "Ne mozete menjati ulogu ili status sopstvenog naloga.");
  }

  const [izmenjen] = await prisma.$transaction([
    prisma.korisnik.update({ where: { id }, data: izmene }),
    ...(izmene.aktivan === false ? [prisma.sesija.deleteMany({ where: { korisnikId: id } })] : []),
  ]);
  return uspeh(izmenjen);
});
