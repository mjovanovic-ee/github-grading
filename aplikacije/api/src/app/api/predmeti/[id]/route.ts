import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { zabraniAkoPostojeOcene } from "@/prava/ocene";
import { proveriPristupPredmetu } from "@/prava/predmeti";
import { prikazPredmeta } from "@/predmeti/prikaz";
import { semaPredmeta } from "@/validacija/predmeti";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const id = procitajId((await params).id);
  await proveriPristupPredmetu(id, korisnik, "ucesnik");

  const predmet = await prisma.predmet.findUnique({ where: { id }, include: prikazPredmeta });
  return uspeh(predmet);
});

export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  await proveriPristupPredmetu(id, korisnik, "upravljanje");
  const podaci = await procitajTelo(zahtev, semaPredmeta);

  const saIstomSifrom = await prisma.predmet.findUnique({ where: { sifra: podaci.sifra } });
  if (saIstomSifrom && saIstomSifrom.id !== id) {
    throw new GreskaApi("KONFLIKT", "Predmet sa ovom sifrom vec postoji.");
  }

  const predmet = await prisma.predmet.update({
    where: { id },
    data: { ...podaci, opis: podaci.opis ?? null },
    include: prikazPredmeta,
  });
  return uspeh(predmet);
});

// Brise predmet sa svim zadacima, timovima i metrikama; nije dozvoljeno ako postoje ocene.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN");
  const id = procitajId((await params).id);
  await proveriPristupPredmetu(id, korisnik, "upravljanje");
  await zabraniAkoPostojeOcene({ zadatak: { predmetId: id } }, "Predmet ima ocenjene timove i ne moze se obrisati.");

  await prisma.predmet.delete({ where: { id } });
  return uspeh({ poruka: "Predmet je obrisan." });
});
