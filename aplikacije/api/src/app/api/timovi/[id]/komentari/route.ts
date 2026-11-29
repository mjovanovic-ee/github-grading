import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { ucitajTim, zahtevajUpravljaca } from "@/prava/timovi";
import { semaKomentara, semaListeKomentara } from "@/validacija/ocene";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

const saAutorom = { autor: { select: osnovniPodaciKorisnika } };

// Clanovi tima vide komentare odmah, bez obzira na status ocene.
export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const timId = procitajId((await params).id);
  await ucitajTim(timId, korisnik);
  const paginacija = semaListeKomentara.parse(parametriUpita(zahtev));

  const [stavke, ukupno] = await Promise.all([
    prisma.komentar.findMany({
      where: { timId },
      include: saAutorom,
      orderBy: { datumKreiranja: "desc" },
      ...prismaPaginacija(paginacija),
    }),
    prisma.komentar.count({ where: { timId } }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});

export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const timId = procitajId((await params).id);
  const { upravljac } = await ucitajTim(timId, korisnik);
  zahtevajUpravljaca(upravljac);
  const { sadrzaj } = await procitajTelo(zahtev, semaKomentara);

  const komentar = await prisma.komentar.create({ data: { timId, autorId: korisnik.id, sadrzaj }, include: saAutorom });
  return uspeh(komentar, 201);
});
