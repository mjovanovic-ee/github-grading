import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import type { Prisma } from "@/generisano/prisma/client";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { jeUpravljacPredmeta, proveriPristupZadatku } from "@/prava/predmeti";
import { proveriNovogClana, proveriVelicinuTima, rokIstekao } from "@/prava/timovi";
import { prikazTima, prikazTimaZaStudente } from "@/timovi/prikaz";
import { semaPretrage, semaTima } from "@/validacija/timovi";
import { parametriUpita, prismaPaginacija, procitajId, stranicaRezultata } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Nastavnik vidi pun prikaz svih timova; student samo nazive i clanove.
export const GET = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const zadatakId = procitajId((await params).id);
  const zadatak = await proveriPristupZadatku(zadatakId, korisnik, "ucesnik");
  const { pretraga, ...paginacija } = semaPretrage.parse(parametriUpita(zahtev));

  const uslov: Prisma.TimWhereInput = { zadatakId, ...(pretraga && { naziv: { contains: pretraga } }) };
  const upravljac = await jeUpravljacPredmeta(zadatak.predmetId, korisnik);

  const [stavke, ukupno] = await Promise.all([
    prisma.tim.findMany({
      where: uslov,
      select: upravljac ? prikazTima : prikazTimaZaStudente,
      orderBy: { naziv: "asc" },
      ...prismaPaginacija(paginacija),
    }),
    prisma.tim.count({ where: uslov }),
  ]);
  return uspeh(stranicaRezultata(stavke, ukupno, paginacija));
});

// Student kreira tim pre roka; on postaje autor i prvi clan.
export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "STUDENT");
  const zadatakId = procitajId((await params).id);
  const zadatak = await proveriPristupZadatku(zadatakId, korisnik, "ucesnik");
  const { naziv, clanovi } = await procitajTelo(zahtev, semaTima);

  if (rokIstekao(zadatak)) {
    throw new GreskaApi("KONFLIKT", "Rok zadatka je istekao; novi timovi se vise ne mogu praviti.");
  }
  const sviClanovi = [korisnik.id, ...clanovi.filter((id) => id !== korisnik.id)];
  proveriVelicinuTima(zadatak, sviClanovi.length);
  for (const korisnikId of sviClanovi) {
    await proveriNovogClana(zadatak, korisnikId);
  }
  if (await prisma.tim.findUnique({ where: { zadatakId_naziv: { zadatakId, naziv } } })) {
    throw new GreskaApi("KONFLIKT", "Tim sa ovim nazivom vec postoji na zadatku.");
  }

  const tim = await prisma.tim.create({
    data: {
      naziv,
      zadatakId,
      kreiraoId: korisnik.id,
      clanovi: { create: sviClanovi.map((korisnikId) => ({ korisnikId })) },
    },
    select: prikazTima,
  });
  return uspeh(tim, 201);
});
