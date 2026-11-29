import type { Prisma } from "@/generisano/prisma/client";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";

export const prikazPredmeta = {
  nastavnici: { select: { nastavnik: { select: osnovniPodaciKorisnika } } },
  _count: { select: { upisi: true, zadaci: true } },
} satisfies Prisma.PredmetInclude;

export const prikazZadatka = {
  kriterijumi: { orderBy: { redosled: "asc" } },
  _count: { select: { timovi: true } },
} satisfies Prisma.ZadatakInclude;
