import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { prikazPredmeta } from "@/predmeti/prikaz";
import { semaPredmeta, semaPretragePredmeta } from "@/validacija/predmeti";
import { parametriUpita, prismaPaginacija, stranicaRezultata } from "@/validacija/zajednicko";

// Admin vidi sve predmete, nastavnik one koje predaje, student one na koje je upisan.
export const GET = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const { pretraga, ...paginacija } = semaPretragePredmeta.parse(parametriUpita(zahtev));

  const uslov: Prisma.PredmetWhereInput = {
    ...(korisnik.uloga === "NASTAVNIK" && { nastavnici: { some: { nastavnikId: korisnik.id } } }),
    ...(korisnik.uloga === "STUDENT" && { upisi: { some: { studentId: korisnik.id } } }),
    ...(pretraga && { OR: [{ naziv: { contains: pretraga } }, { sifra: { contains: pretraga } }] }),
  };

  const [stavke, ukupno] = await Promise.all([
    prisma.predmet.findMany({
      where: uslov,
      include: prikazPredmeta,
      orderBy: [{ skolskaGodina: "desc" }, { naziv: "asc" }],
      ...prismaPaginacija(paginacija),
    }),
    prisma.predmet.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});

// Nastavnik koji kreira predmet automatski postaje njegov nastavnik.
export const POST = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const podaci = await procitajTelo(zahtev, semaPredmeta);

  if (await prisma.predmet.findUnique({ where: { sifra: podaci.sifra } })) {
    throw new GreskaApi("KONFLIKT", "Predmet sa ovom sifrom vec postoji.");
  }

  const predmet = await prisma.predmet.create({
    data: {
      ...podaci,
      ...(korisnik.uloga === "NASTAVNIK" && { nastavnici: { create: { nastavnikId: korisnik.id } } }),
    },
    include: prikazPredmeta,
  });
  return uspeh(predmet, 201);
});
