import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { obradiZahtev, uspeh } from "@/odgovori";

// Zadaci sa predmeta na koje je student upisan, sa njegovim timom na svakom (null ako jos nema tim).
// Sluzi za studentski panel: moji timovi, rokovi i zadaci za koje treba napraviti tim.
export const GET = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "STUDENT");

  const zadaci = await prisma.zadatak.findMany({
    where: { predmet: { upisi: { some: { studentId: korisnik.id } } } },
    orderBy: { rok: "asc" },
    select: {
      id: true,
      naslov: true,
      rok: true,
      maksVelicinaTima: true,
      predmet: { select: { id: true, sifra: true, naziv: true } },
      kriterijumi: { select: { maksPoena: true } },
      clanovi: {
        where: { korisnikId: korisnik.id },
        select: {
          tim: {
            select: {
              id: true,
              naziv: true,
              _count: { select: { clanovi: true } },
              repozitorijum: { select: { id: true, statusPrijave: true, statusSinhronizacije: true } },
              ocena: { select: { status: true, ukupnoPoena: true } },
            },
          },
        },
      },
    },
  });

  return uspeh(
    zadaci.map(({ clanovi, kriterijumi, ...zadatak }) => {
      const tim = clanovi[0]?.tim ?? null;
      return {
        ...zadatak,
        maksPoena: kriterijumi.reduce((zbir, k) => zbir + k.maksPoena, 0),
        tim: tim && {
          id: tim.id,
          naziv: tim.naziv,
          brojClanova: tim._count.clanovi,
          repozitorijum: tim.repozitorijum,
          // Student vidi ocenu tek kada je objavljena.
          ocena: tim.ocena?.status === "OBJAVLJENA" ? { ukupnoPoena: tim.ocena.ukupnoPoena } : null,
        },
      };
    }),
  );
});
