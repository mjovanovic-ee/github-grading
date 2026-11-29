import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { obradiZahtev, uspeh } from "@/odgovori";
import { proveriPristupZadatku } from "@/prava/predmeti";
import { semaPretrage } from "@/validacija/timovi";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Aktivni studenti upisani na predmet koji jos nemaju tim na ovom zadatku (za izbor saigraca).
export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const zadatakId = procitajId((await params).id);
  const zadatak = await proveriPristupZadatku(zadatakId, korisnik, "ucesnik");
  const { pretraga, ...paginacija } = semaPretrage.parse(parametriUpita(zahtev));

  const uslov: Prisma.KorisnikWhereInput = {
    uloga: "STUDENT",
    aktivan: true,
    upisiNaPredmete: { some: { predmetId: zadatak.predmetId } },
    clanstvaUTimovima: { none: { zadatakId } },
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
      select: osnovniPodaciKorisnika,
      orderBy: [{ prezime: "asc" }, { ime: "asc" }],
      ...prismaPaginacija(paginacija),
    }),
    prisma.korisnik.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});
