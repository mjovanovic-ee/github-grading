import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { uPeriodu } from "@/github/filteri";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { obradiZahtev, uspeh } from "@/odgovori";
import { ucitajRepozitorijum } from "@/prava/repozitorijumi";
import { semaPretrageTiketa } from "@/validacija/repozitorijumi";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const repozitorijumId = procitajId((await params).id);
  await ucitajRepozitorijum(repozitorijumId, korisnik);
  const { autorId, stanje, od, do: doDatuma, ...paginacija } = semaPretrageTiketa.parse(parametriUpita(zahtev));

  const uslov: Prisma.TiketWhereInput = {
    repozitorijumId,
    autorId,
    stanje,
    datumOtvaranja: uPeriodu(od, doDatuma),
  };
  const [stavke, ukupno] = await Promise.all([
    prisma.tiket.findMany({
      where: uslov,
      include: { autor: { select: osnovniPodaciKorisnika } },
      orderBy: { broj: "desc" },
      ...prismaPaginacija(paginacija),
    }),
    prisma.tiket.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});
