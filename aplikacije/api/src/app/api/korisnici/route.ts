import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { obradiZahtev, uspeh } from "@/odgovori";
import { semaPretrageKorisnika } from "@/validacija/korisnici";
import { parametriUpita, prismaPaginacija, stranicaRezultata } from "@/validacija/zajednicko";

// Admin vidi sve korisnike; nastavnik samo aktivne studente (da bi ih upisao na predmet).
export const GET = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const { uloga, pretraga, ...paginacija } = semaPretrageKorisnika.parse(parametriUpita(zahtev));

  const uslov: Prisma.KorisnikWhereInput = {
    ...(korisnik.uloga === "NASTAVNIK" ? { uloga: "STUDENT", aktivan: true } : uloga && { uloga }),
    ...(pretraga && {
      OR: [
        { ime: { contains: pretraga } },
        { prezime: { contains: pretraga } },
        { email: { contains: pretraga } },
      ],
    }),
  };

  const [stavke, ukupno] = await Promise.all([
    prisma.korisnik.findMany({
      where: uslov,
      orderBy: [{ prezime: "asc" }, { ime: "asc" }],
      ...prismaPaginacija(paginacija),
    }),
    prisma.korisnik.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});
