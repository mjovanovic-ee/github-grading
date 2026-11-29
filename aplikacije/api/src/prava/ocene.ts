import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { GreskaApi } from "@/odgovori";

// Brisanje predmeta/zadatka i menjanje rubrike nisu dozvoljeni kada vec postoje ocene.
export async function zabraniAkoPostojeOcene(uslovTima: Prisma.TimWhereInput, poruka: string) {
  const brojOcena = await prisma.ocena.count({ where: { tim: uslovTima } });
  if (brojOcena > 0) {
    throw new GreskaApi("KONFLIKT", poruka);
  }
}
