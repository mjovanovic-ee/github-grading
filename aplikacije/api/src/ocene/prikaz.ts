import { prisma } from "@/baza/klijent";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";

// Ocena sa stavkama poredjanim po rubrici, najvecim mogucim brojem poena i listom jos neocenjenih kriterijuma.
export async function prikaziOcenu(timId: number, zadatakId: number) {
  const [ocena, kriterijumi] = await Promise.all([
    prisma.ocena.findUnique({
      where: { timId },
      include: { ocenio: { select: osnovniPodaciKorisnika }, stavke: true },
    }),
    prisma.kriterijumRubrike.findMany({ where: { zadatakId }, orderBy: { redosled: "asc" } }),
  ]);
  if (!ocena) {
    return null;
  }

  const poeniPoKriterijumu = new Map(ocena.stavke.map((s) => [s.kriterijumId, s.poeni]));
  const { stavke: _, ...osnovno } = ocena;
  return {
    ...osnovno,
    maksPoena: kriterijumi.reduce((zbir, k) => zbir + k.maksPoena, 0),
    stavke: kriterijumi
      .filter((k) => poeniPoKriterijumu.has(k.id))
      .map((k) => ({
        kriterijum: { id: k.id, naziv: k.naziv, maksPoena: k.maksPoena, redosled: k.redosled },
        poeni: poeniPoKriterijumu.get(k.id)!,
      })),
    neocenjeniKriterijumi: kriterijumi
      .filter((k) => !poeniPoKriterijumu.has(k.id))
      .map((k) => ({ id: k.id, naziv: k.naziv, maksPoena: k.maksPoena })),
  };
}
