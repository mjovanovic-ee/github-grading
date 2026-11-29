import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { zabraniAkoPostojeOcene } from "@/prava/ocene";
import { proveriPristupZadatku } from "@/prava/predmeti";
import { prikazZadatka } from "@/predmeti/prikaz";
import { semaZadatka } from "@/validacija/zadaci";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const id = procitajId((await params).id);
  await proveriPristupZadatku(id, korisnik, "ucesnik");

  const zadatak = await prisma.zadatak.findUnique({
    where: { id },
    include: { ...prikazZadatka, predmet: { select: { id: true, sifra: true, naziv: true } } },
  });
  return uspeh(zadatak);
});

export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  await proveriPristupZadatku(id, korisnik, "upravljanje");
  const podaci = await procitajTelo(zahtev, semaZadatka);

  // Najveca velicina tima ne sme biti manja od broja clanova u vec formiranim timovima.
  const najveciTim = await prisma.tim.findFirst({
    where: { zadatakId: id },
    orderBy: { clanovi: { _count: "desc" } },
    select: { naziv: true, _count: { select: { clanovi: true } } },
  });
  if (najveciTim && najveciTim._count.clanovi > podaci.maksVelicinaTima) {
    throw new GreskaApi(
      "KONFLIKT",
      `Tim "${najveciTim.naziv}" vec ima ${najveciTim._count.clanovi} clanova, sto je vise od nove najvece velicine tima.`,
    );
  }

  const zadatak = await prisma.zadatak.update({ where: { id }, data: podaci, include: prikazZadatka });
  return uspeh(zadatak);
});

// Brise zadatak sa timovima, repozitorijumima i metrikama; nije dozvoljeno ako postoje ocene.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  await proveriPristupZadatku(id, korisnik, "upravljanje");
  await zabraniAkoPostojeOcene({ zadatakId: id }, "Zadatak ima ocenjene timove i ne moze se obrisati.");

  await prisma.zadatak.delete({ where: { id } });
  return uspeh({ poruka: "Zadatak je obrisan." });
});
