import { prisma } from "@/baza/klijent";
import { GreskaApi } from "@/odgovori";

// Proverava da email i GitHub korisnicko ime nisu zauzeti (osim od strane korisnika `osimKorisnikaId`).
export async function proveriJedinstvenost(
  { email, githubKorisnickoIme }: { email?: string; githubKorisnickoIme?: string | null },
  osimKorisnikaId?: number,
) {
  if (email) {
    const postojeci = await prisma.korisnik.findUnique({ where: { email } });
    if (postojeci && postojeci.id !== osimKorisnikaId) {
      throw new GreskaApi("KONFLIKT", "Korisnik sa ovom email adresom vec postoji.");
    }
  }
  if (githubKorisnickoIme) {
    const postojeci = await prisma.korisnik.findUnique({ where: { githubKorisnickoIme } });
    if (postojeci && postojeci.id !== osimKorisnikaId) {
      throw new GreskaApi("KONFLIKT", "Ovo GitHub korisnicko ime vec koristi drugi korisnik.");
    }
  }
}
