import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { proveriRepozitorijumNaGithubu } from "@/github/repozitorijum";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { rokIstekao, ucitajTim } from "@/prava/timovi";
import { semaPrijaveRepozitorijuma } from "@/validacija/repozitorijumi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

async function procitajIProveri(zahtev: Request, timId: number) {
  const { adresa } = await procitajTelo(zahtev, semaPrijaveRepozitorijuma);
  const github = await proveriRepozitorijumNaGithubu(adresa);

  const zauzet = await prisma.repozitorijum.findFirst({
    where: { OR: [{ githubId: github.githubId }, { vlasnik: github.vlasnik, naziv: github.naziv }], NOT: { timId } },
  });
  if (zauzet) {
    throw new GreskaApi("KONFLIKT", "Ovaj repozitorijum je vec prijavio drugi tim.");
  }
  return github;
}

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const timId = procitajId((await params).id);
  await ucitajTim(timId, korisnik);

  const repozitorijum = await prisma.repozitorijum.findUnique({ where: { timId } });
  if (!repozitorijum) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim jos nije prijavio repozitorijum.");
  }
  return uspeh(repozitorijum);
});

// Clan tima prijavljuje repozitorijum; prijava posle roka je dozvoljena, ali se oznacava kao zakasnela.
export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "STUDENT");
  const timId = procitajId((await params).id);
  const { tim } = await ucitajTim(timId, korisnik);

  if (tim.repozitorijum) {
    throw new GreskaApi("KONFLIKT", "Tim je vec prijavio repozitorijum; za izmenu koristite PUT.");
  }
  const github = await procitajIProveri(zahtev, timId);

  const repozitorijum = await prisma.repozitorijum.create({
    data: { ...github, timId, kasni: rokIstekao(tim.zadatak) },
  });
  return uspeh(repozitorijum, 201);
});

// Izmena je moguca dok prijava ceka pregled ili je odbijena; prijava se ponovo salje na pregled.
export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "STUDENT");
  const timId = procitajId((await params).id);
  const { tim } = await ucitajTim(timId, korisnik);

  const postojeci = await prisma.repozitorijum.findUnique({ where: { timId } });
  if (!postojeci) {
    throw new GreskaApi("NIJE_PRONADJENO", "Tim jos nije prijavio repozitorijum; za prijavu koristite POST.");
  }
  if (postojeci.statusPrijave === "ODOBRENA") {
    throw new GreskaApi("KONFLIKT", "Odobren repozitorijum se ne moze menjati.");
  }
  const github = await procitajIProveri(zahtev, timId);
  const drugiRepozitorijum = github.githubId !== postojeci.githubId;

  const [repozitorijum] = await prisma.$transaction([
    prisma.repozitorijum.update({
      where: { timId },
      data: {
        ...github,
        statusPrijave: "NA_CEKANJU",
        razlogOdbijanja: null,
        datumPrijave: new Date(),
        kasni: rokIstekao(tim.zadatak),
        pregledaoId: null,
        datumPregleda: null,
        // Metrike starog repozitorijuma vise ne vaze.
        ...(drugiRepozitorijum && {
          statusSinhronizacije: "NIJE_POKRENUTA",
          poslednjaSinhronizacija: null,
          greskaSinhronizacije: null,
        }),
      },
    }),
    ...(drugiRepozitorijum
      ? [
          prisma.komit.deleteMany({ where: { repozitorijumId: postojeci.id } }),
          prisma.pullZahtev.deleteMany({ where: { repozitorijumId: postojeci.id } }),
          prisma.tiket.deleteMany({ where: { repozitorijumId: postojeci.id } }),
        ]
      : []),
  ]);
  return uspeh(repozitorijum);
});
