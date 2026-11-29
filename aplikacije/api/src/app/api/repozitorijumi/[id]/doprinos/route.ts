import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { uPeriodu } from "@/github/filteri";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { obradiZahtev, uspeh } from "@/odgovori";
import { ucitajRepozitorijum } from "@/prava/repozitorijumi";
import { semaPerioda } from "@/validacija/repozitorijumi";
import { parametriUpita, procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

const procenat = (deo: number, celina: number) => (celina === 0 ? 0 : Math.round((deo / celina) * 1000) / 10);

// Doprinos svakog clana tima (komitovi, linije, pull zahtevi, tiketi) i autori koji nisu clanovi tima.
export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const repozitorijumId = procitajId((await params).id);
  const { repozitorijum, tim } = await ucitajRepozitorijum(repozitorijumId, korisnik);
  const { od, do: doDatuma } = semaPerioda.parse(parametriUpita(zahtev));

  const [clanovi, komitovi, pullZahtevi, tiketi] = await Promise.all([
    prisma.korisnik.findMany({
      where: { id: { in: tim.clanovi.map((c) => c.korisnikId) } },
      select: osnovniPodaciKorisnika,
      orderBy: [{ prezime: "asc" }, { ime: "asc" }],
    }),
    prisma.komit.groupBy({
      by: ["autorId", "autorGithubIme"],
      where: { repozitorijumId, vremeKomita: uPeriodu(od, doDatuma) },
      _count: { _all: true },
      _sum: { dodateLinije: true, obrisaneLinije: true },
    }),
    prisma.pullZahtev.groupBy({
      by: ["autorId", "autorGithubIme", "stanje"],
      where: { repozitorijumId, datumOtvaranja: uPeriodu(od, doDatuma) },
      _count: { _all: true },
    }),
    prisma.tiket.groupBy({
      by: ["autorId", "autorGithubIme", "stanje"],
      where: { repozitorijumId, datumOtvaranja: uPeriodu(od, doDatuma) },
      _count: { _all: true },
    }),
  ]);

  // Autor se racuna kao clan tima samo ako je povezan sa korisnikom koji je u timu;
  // svi ostali (nepovezani GitHub nalozi ili korisnici van tima) grupisu se po GitHub imenu.
  const idClanova = new Set(clanovi.map((c) => c.id));
  const kljuc = (red: { autorId: number | null; autorGithubIme: string | null }) =>
    red.autorId !== null && idClanova.has(red.autorId) ? `clan:${red.autorId}` : `github:${red.autorGithubIme ?? "nepoznat"}`;

  type Doprinos = {
    komitovi: number;
    dodateLinije: number;
    obrisaneLinije: number;
    pullZahtevi: { ukupno: number; spojeni: number };
    tiketi: { ukupno: number; zatvoreni: number };
  };
  const doprinosi = new Map<string, Doprinos>();
  const doprinos = (k: string) => {
    if (!doprinosi.has(k)) {
      doprinosi.set(k, {
        komitovi: 0,
        dodateLinije: 0,
        obrisaneLinije: 0,
        pullZahtevi: { ukupno: 0, spojeni: 0 },
        tiketi: { ukupno: 0, zatvoreni: 0 },
      });
    }
    return doprinosi.get(k)!;
  };

  for (const red of komitovi) {
    const d = doprinos(kljuc(red));
    d.komitovi += red._count._all;
    d.dodateLinije += red._sum.dodateLinije ?? 0;
    d.obrisaneLinije += red._sum.obrisaneLinije ?? 0;
  }
  for (const red of pullZahtevi) {
    const d = doprinos(kljuc(red));
    d.pullZahtevi.ukupno += red._count._all;
    if (red.stanje === "SPOJEN") d.pullZahtevi.spojeni += red._count._all;
  }
  for (const red of tiketi) {
    const d = doprinos(kljuc(red));
    d.tiketi.ukupno += red._count._all;
    if (red.stanje === "ZATVOREN") d.tiketi.zatvoreni += red._count._all;
  }

  const ukupnoKomitova = komitovi.reduce((zbir, red) => zbir + red._count._all, 0);
  const saUdelom = (d: Doprinos) => ({ ...d, udeoKomitova: procenat(d.komitovi, ukupnoKomitova) });

  return uspeh({
    repozitorijum: {
      id: repozitorijum.id,
      adresa: repozitorijum.adresa,
      statusSinhronizacije: repozitorijum.statusSinhronizacije,
      poslednjaSinhronizacija: repozitorijum.poslednjaSinhronizacija,
    },
    period: { od: od ?? null, do: doDatuma ?? null },
    ukupnoKomitova,
    clanovi: clanovi.map((clan) => ({ korisnik: clan, ...saUdelom(doprinos(`clan:${clan.id}`)) })),
    ostaliAutori: [...doprinosi.entries()]
      .filter(([k]) => k.startsWith("github:"))
      .map(([k, d]) => ({ githubIme: k.slice("github:".length), ...saUdelom(d) })),
  });
});
