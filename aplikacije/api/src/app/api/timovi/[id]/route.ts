import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { proveriDaStudentMozeDaMenja, rokIstekao, ucitajTim } from "@/prava/timovi";
import { prikazTima, sakrijNeobjavljenuOcenu } from "@/timovi/prikaz";
import { semaIzmeneTima } from "@/validacija/timovi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const id = procitajId((await params).id);
  const { upravljac } = await ucitajTim(id, korisnik);

  const tim = await prisma.tim.findUniqueOrThrow({
    where: { id },
    select: { ...prikazTima, zadatak: { select: { id: true, naslov: true, rok: true, maksVelicinaTima: true, predmetId: true } } },
  });
  return uspeh(sakrijNeobjavljenuOcenu(tim, upravljac));
});

export const PATCH = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const id = procitajId((await params).id);
  const { tim, upravljac } = await ucitajTim(id, korisnik);
  proveriDaStudentMozeDaMenja(tim, upravljac);
  const { naziv } = await procitajTelo(zahtev, semaIzmeneTima);

  const saIstimNazivom = await prisma.tim.findUnique({ where: { zadatakId_naziv: { zadatakId: tim.zadatakId, naziv } } });
  if (saIstimNazivom && saIstimNazivom.id !== id) {
    throw new GreskaApi("KONFLIKT", "Tim sa ovim nazivom vec postoji na zadatku.");
  }

  const izmenjen = await prisma.tim.update({ where: { id }, data: { naziv }, select: prikazTima });
  return uspeh(sakrijNeobjavljenuOcenu(izmenjen, upravljac));
});

// Autor brise tim pre roka dok nema prijavljen repozitorijum; nastavnik i admin dok tim nema ocenu.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const id = procitajId((await params).id);
  const { tim, upravljac, autor } = await ucitajTim(id, korisnik);

  if (upravljac) {
    if (tim.ocena) {
      throw new GreskaApi("KONFLIKT", "Tim je ocenjen i ne moze se obrisati.");
    }
  } else if (!autor) {
    throw new GreskaApi("ZABRANJENO", "Samo autor tima moze da obrise tim.");
  } else if (tim.repozitorijum || tim.ocena) {
    throw new GreskaApi("KONFLIKT", "Tim je vec prijavio repozitorijum; obrisati ga moze samo nastavnik.");
  } else if (rokIstekao(tim.zadatak)) {
    throw new GreskaApi("KONFLIKT", "Rok zadatka je istekao; tim moze obrisati samo nastavnik.");
  }

  await prisma.tim.delete({ where: { id } });
  return uspeh({ poruka: "Tim je obrisan." });
});
