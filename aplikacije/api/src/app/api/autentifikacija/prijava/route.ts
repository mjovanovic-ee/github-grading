import bcrypt from "bcryptjs";
import { napraviSesiju } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { semaPrijave } from "@/validacija/korisnici";

// Poredimo i kada korisnik ne postoji, da vreme odgovora ne otkriva koje email adrese su registrovane.
const LAZNI_HASH = bcrypt.hashSync("lazna-lozinka", 10);

export const POST = obradiZahtev(async (zahtev) => {
  const { email, lozinka } = await procitajTelo(zahtev, semaPrijave);

  const korisnik = await prisma.korisnik.findUnique({ where: { email }, omit: { lozinkaHash: false } });
  const lozinkaIspravna = await bcrypt.compare(lozinka, korisnik?.lozinkaHash ?? LAZNI_HASH);
  if (!korisnik || !lozinkaIspravna) {
    throw new GreskaApi("NEAUTORIZOVAN", "Pogresan email ili lozinka.");
  }
  if (!korisnik.aktivan) {
    throw new GreskaApi("NALOG_DEAKTIVIRAN", "Nalog je deaktiviran.");
  }

  const { lozinkaHash: _, ...bezLozinke } = korisnik;
  const sesija = await napraviSesiju(korisnik.id);
  return uspeh({ ...sesija, korisnik: bezLozinke });
});
