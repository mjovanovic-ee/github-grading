import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { zabraniAkoPostojeOcene } from "@/prava/ocene";
import { proveriPristupZadatku } from "@/prava/predmeti";
import { semaRubrike } from "@/validacija/zadaci";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

async function rubrika(zadatakId: number) {
  const kriterijumi = await prisma.kriterijumRubrike.findMany({ where: { zadatakId }, orderBy: { redosled: "asc" } });
  return { kriterijumi, ukupnoPoena: kriterijumi.reduce((zbir, k) => zbir + k.maksPoena, 0) };
}

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const zadatakId = procitajId((await params).id);
  await proveriPristupZadatku(zadatakId, korisnik, "ucesnik");
  return uspeh(await rubrika(zadatakId));
});

// Zamenjuje celu rubriku; redosled kriterijuma odgovara redosledu u listi.
export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const zadatakId = procitajId((await params).id);
  await proveriPristupZadatku(zadatakId, korisnik, "upravljanje");
  const { kriterijumi } = await procitajTelo(zahtev, semaRubrike);
  await zabraniAkoPostojeOcene({ zadatakId }, "Rubrika se ne moze menjati jer postoje ocene po njoj.");

  await prisma.$transaction([
    prisma.kriterijumRubrike.deleteMany({ where: { zadatakId } }),
    prisma.kriterijumRubrike.createMany({
      data: kriterijumi.map((kriterijum, redosled) => ({ ...kriterijum, zadatakId, redosled })),
    }),
  ]);
  return uspeh(await rubrika(zadatakId));
});
