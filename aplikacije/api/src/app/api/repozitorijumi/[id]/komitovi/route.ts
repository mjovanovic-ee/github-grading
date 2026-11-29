import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { uPeriodu } from "@/github/filteri";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { obradiZahtev, uspeh } from "@/odgovori";
import { ucitajRepozitorijum } from "@/prava/repozitorijumi";
import { semaPretrageMetrika } from "@/validacija/repozitorijumi";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const repozitorijumId = procitajId((await params).id);
  await ucitajRepozitorijum(repozitorijumId, korisnik);
  const { autorId, od, do: doDatuma, ...paginacija } = semaPretrageMetrika.parse(parametriUpita(zahtev));

  const uslov: Prisma.KomitWhereInput = { repozitorijumId, autorId, vremeKomita: uPeriodu(od, doDatuma) };
  const [stavke, ukupno] = await Promise.all([
    prisma.komit.findMany({
      where: uslov,
      include: { autor: { select: osnovniPodaciKorisnika } },
      orderBy: { vremeKomita: "desc" },
      ...prismaPaginacija(paginacija),
    }),
    prisma.komit.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});
