import bcrypt from "bcryptjs";
import { napraviSesiju } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { proveriJedinstvenost } from "@/korisnici/jedinstvenost";
import { obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { semaRegistracije } from "@/validacija/korisnici";

// Javna registracija uvek pravi nalog sa ulogom STUDENT; ulogu kasnije menja admin.
export const POST = obradiZahtev(async (zahtev) => {
  const { lozinka, ...podaci } = await procitajTelo(zahtev, semaRegistracije);
  await proveriJedinstvenost(podaci);

  const korisnik = await prisma.korisnik.create({
    data: { ...podaci, lozinkaHash: await bcrypt.hash(lozinka, 10), uloga: "STUDENT" },
  });
  const sesija = await napraviSesiju(korisnik.id);
  return uspeh({ ...sesija, korisnik }, 201);
});
