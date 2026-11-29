import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { proveriJedinstvenost } from "@/korisnici/jedinstvenost";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { semaIzmeneProfila } from "@/validacija/korisnici";

export const GET = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  return uspeh(korisnik);
});

export const PATCH = obradiZahtev(async (zahtev) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const izmene = await procitajTelo(zahtev, semaIzmeneProfila);
  await proveriJedinstvenost(izmene, korisnik.id);

  const izmenjen = await prisma.korisnik.update({ where: { id: korisnik.id }, data: izmene });
  return uspeh(izmenjen);
});
