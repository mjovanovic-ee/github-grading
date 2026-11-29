import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/baza/klijent";
import type { Uloga } from "@/generisano/prisma/client";
import { GreskaApi } from "@/odgovori";

const TRAJANJE_SESIJE_MS = 24 * 60 * 60 * 1000;

// U bazi cuvamo samo SHA-256 tokena, pa procurela tabela sesija ne daje pristup nalozima.
function hesirajToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function napraviSesiju(korisnikId: number) {
  const token = randomBytes(32).toString("base64url");
  const istice = new Date(Date.now() + TRAJANJE_SESIJE_MS);
  await prisma.sesija.create({ data: { korisnikId, tokenHash: hesirajToken(token), istice } });
  return { token, istice };
}

function procitajToken(zahtev: Request) {
  const zaglavlje = zahtev.headers.get("authorization") ?? "";
  const [sema, token] = zaglavlje.split(" ");
  return sema?.toLowerCase() === "bearer" && token ? token : null;
}

// Vraca prijavljenog korisnika i njegovu sesiju; ako su navedene uloge, korisnik mora imati jednu od njih.
export async function zahtevajKorisnika(zahtev: Request, ...dozvoljeneUloge: Uloga[]) {
  const token = procitajToken(zahtev);
  if (!token) {
    throw new GreskaApi("NEAUTORIZOVAN", "Potrebna je prijava.");
  }

  const sesija = await prisma.sesija.findUnique({
    where: { tokenHash: hesirajToken(token) },
    include: { korisnik: true },
  });
  if (!sesija || sesija.istice <= new Date()) {
    if (sesija) {
      await prisma.sesija.delete({ where: { id: sesija.id } });
    }
    throw new GreskaApi("NEAUTORIZOVAN", "Sesija je istekla ili ne postoji. Prijavite se ponovo.");
  }

  const { korisnik } = sesija;
  if (!korisnik.aktivan) {
    throw new GreskaApi("NALOG_DEAKTIVIRAN", "Nalog je deaktiviran.");
  }
  if (dozvoljeneUloge.length > 0 && !dozvoljeneUloge.includes(korisnik.uloga)) {
    throw new GreskaApi("ZABRANJENO", "Nemate pravo da izvrsite ovu akciju.");
  }
  return { korisnik, sesijaId: sesija.id };
}

export type PrijavljeniKorisnik = Awaited<ReturnType<typeof zahtevajKorisnika>>["korisnik"];
