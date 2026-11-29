import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { semaPretrageStudenata, semaUpisaStudenta } from "@/validacija/predmeti";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

const prikazUpisa = {
  datumUpisa: true,
  student: { select: osnovniPodaciKorisnika },
} satisfies Prisma.UpisNaPredmetSelect;

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const predmetId = procitajId((await params).id);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");
  const { pretraga, ...paginacija } = semaPretrageStudenata.parse(parametriUpita(zahtev));

  const uslov: Prisma.UpisNaPredmetWhereInput = {
    predmetId,
    ...(pretraga && {
      student: {
        OR: [
          { ime: { contains: pretraga } },
          { prezime: { contains: pretraga } },
          { email: { contains: pretraga } },
        ],
      },
    }),
  };

  const [stavke, ukupno] = await Promise.all([
    prisma.upisNaPredmet.findMany({
      where: uslov,
      select: prikazUpisa,
      orderBy: [{ student: { prezime: "asc" } }, { student: { ime: "asc" } }],
      ...prismaPaginacija(paginacija),
    }),
    prisma.upisNaPredmet.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});

export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const predmetId = procitajId((await params).id);
  await proveriPristupPredmetu(predmetId, korisnik, "upravljanje");
  const { studentId } = await procitajTelo(zahtev, semaUpisaStudenta);

  const student = await prisma.korisnik.findUnique({ where: { id: studentId } });
  if (!student || student.uloga !== "STUDENT" || !student.aktivan) {
    throw new GreskaApi("NEISPRAVNI_PODACI", "Izabrani korisnik nije aktivan student.");
  }
  if (await prisma.upisNaPredmet.findUnique({ where: { predmetId_studentId: { predmetId, studentId } } })) {
    throw new GreskaApi("KONFLIKT", "Student je vec upisan na ovaj predmet.");
  }

  const upis = await prisma.upisNaPredmet.create({
    data: { predmetId, studentId, upisaoId: korisnik.id },
    select: prikazUpisa,
  });
  return uspeh(upis, 201);
});
