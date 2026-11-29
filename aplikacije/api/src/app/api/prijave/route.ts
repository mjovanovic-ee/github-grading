import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { obradiZahtev, uspeh } from "@/odgovori";
import { semaPretragePrijava } from "@/validacija/repozitorijumi";
import { parametriUpita, prismaPaginacija, stranicaRezultata } from "@/validacija/zajednicko";

// Prijave repozitorijuma sa svih predmeta koje nastavnik predaje (admin vidi sve), od najstarije.
export const GET = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const { statusPrijave, ...paginacija } = semaPretragePrijava.parse(parametriUpita(zahtev));

  const uslov: Prisma.RepozitorijumWhereInput = {
    statusPrijave,
    ...(korisnik.uloga === "NASTAVNIK" && {
      tim: { zadatak: { predmet: { nastavnici: { some: { nastavnikId: korisnik.id } } } } },
    }),
  };

  const [stavke, ukupno] = await Promise.all([
    prisma.repozitorijum.findMany({
      where: uslov,
      include: {
        tim: {
          select: {
            id: true,
            naziv: true,
            zadatak: {
              select: { id: true, naslov: true, rok: true, predmet: { select: { id: true, sifra: true, naziv: true } } },
            },
          },
        },
      },
      orderBy: { datumPrijave: "asc" },
      ...prismaPaginacija(paginacija),
    }),
    prisma.repozitorijum.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});
