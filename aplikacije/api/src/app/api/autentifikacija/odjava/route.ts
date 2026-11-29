import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { obradiZahtev, uspeh } from "@/odgovori";

export const POST = obradiZahtev(async (zahtev) => {
  const { sesijaId } = await zahtevajKorisnika(zahtev);
  await prisma.sesija.delete({ where: { id: sesijaId } });
  return uspeh({ poruka: "Uspesno ste se odjavili." });
});
