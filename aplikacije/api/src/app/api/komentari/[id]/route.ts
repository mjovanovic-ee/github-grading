import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { prisma } from "@/baza/klijent";
import { osnovniPodaciKorisnika } from "@/korisnici/prikaz";
import { GreskaApi, obradiZahtev, procitajTelo, uspeh } from "@/odgovori";
import { semaKomentara } from "@/validacija/ocene";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

async function ucitajKomentar(id: number) {
  const komentar = await prisma.komentar.findUnique({ where: { id } });
  if (!komentar) {
    throw new GreskaApi("NIJE_PRONADJENO", "Komentar ne postoji.");
  }
  return komentar;
}

// Komentar menja samo njegov autor.
export const PUT = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  const komentar = await ucitajKomentar(id);
  if (komentar.autorId !== korisnik.id) {
    throw new GreskaApi("ZABRANJENO", "Komentar moze menjati samo njegov autor.");
  }
  const { sadrzaj } = await procitajTelo(zahtev, semaKomentara);

  const izmenjen = await prisma.komentar.update({
    where: { id },
    data: { sadrzaj },
    include: { autor: { select: osnovniPodaciKorisnika } },
  });
  return uspeh(izmenjen);
});

// Komentar brise autor ili admin.
export const DELETE = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev, "ADMIN", "NASTAVNIK");
  const id = procitajId((await params).id);
  const komentar = await ucitajKomentar(id);
  if (komentar.autorId !== korisnik.id && korisnik.uloga !== "ADMIN") {
    throw new GreskaApi("ZABRANJENO", "Komentar moze obrisati samo autor ili admin.");
  }

  await prisma.komentar.delete({ where: { id } });
  return uspeh({ poruka: "Komentar je obrisan." });
});
