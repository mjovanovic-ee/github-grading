import { zahtevajKorisnika } from "@/autentifikacija/sesija";
import { sinhronizuj } from "@/github/sinhronizacija";
import { GreskaApi, obradiZahtev, uspeh } from "@/odgovori";
import { ucitajRepozitorijum } from "@/prava/repozitorijumi";
import { procitajId } from "@/validacija/zajednicko";

type Kontekst = { params: Promise<{ id: string }> };

// Rucna, sinhrona sinhronizacija: odgovor stize kada su svi podaci povuceni sa GitHub-a.
export const POST = obradiZahtev(async (zahtev, { params }: Kontekst) => {
  const { korisnik } = await zahtevajKorisnika(zahtev);
  const { repozitorijum } = await ucitajRepozitorijum(procitajId((await params).id), korisnik);
  if (repozitorijum.statusPrijave !== "ODOBRENA") {
    throw new GreskaApi("KONFLIKT", "Sinhronizacija je moguca tek kada nastavnik odobri repozitorijum.");
  }
  return uspeh(await sinhronizuj(repozitorijum));
});
