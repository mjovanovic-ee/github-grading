"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { GreskaApi } from "@/api/klijent";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { OkvirForme } from "@/komponente/OkvirForme";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import {
  MAKS_DUZINA_LOZINKE,
  MIN_DUZINA_LOZINKE,
  OBRAZAC_EMAILA,
  OBRAZAC_GITHUB_IMENA,
  imaGresaka,
  type Greske,
} from "@/pomocno/validacija";

type Polje = "ime" | "prezime" | "email" | "lozinka" | "ponovljenaLozinka" | "githubKorisnickoIme";
type Podaci = Record<Polje, string>;

const prazno: Podaci = { ime: "", prezime: "", email: "", lozinka: "", ponovljenaLozinka: "", githubKorisnickoIme: "" };

function proveri(p: Podaci): Greske<Polje> {
  return {
    ime: !p.ime.trim() ? "Unesite ime." : undefined,
    prezime: !p.prezime.trim() ? "Unesite prezime." : undefined,
    email: !p.email.trim() ? "Unesite email." : !OBRAZAC_EMAILA.test(p.email.trim()) ? "Email nije ispravan." : undefined,
    lozinka:
      p.lozinka.length < MIN_DUZINA_LOZINKE
        ? `Lozinka mora imati najmanje ${MIN_DUZINA_LOZINKE} znakova.`
        : p.lozinka.length > MAKS_DUZINA_LOZINKE
          ? `Lozinka moze imati najvise ${MAKS_DUZINA_LOZINKE} znakova.`
          : undefined,
    ponovljenaLozinka: p.ponovljenaLozinka !== p.lozinka ? "Lozinke se ne poklapaju." : undefined,
    githubKorisnickoIme:
      p.githubKorisnickoIme.trim() && !OBRAZAC_GITHUB_IMENA.test(p.githubKorisnickoIme.trim())
        ? "GitHub korisnicko ime nije ispravno."
        : undefined,
  };
}

// Greske sa servera vezujemo za polja forme (provera po poljima ili zauzet email / GitHub ime).
function greskeSaServera(izuzetak: GreskaApi): { poljima: Greske<Polje>; forme: string | null } {
  if (izuzetak.kod === "NEISPRAVNI_PODACI") {
    const polja: Polje[] = ["ime", "prezime", "email", "lozinka", "githubKorisnickoIme"];
    const poljima = Object.fromEntries(polja.map((p) => [p, izuzetak.porukaZaPolje(p)]));
    return { poljima, forme: imaGresaka(poljima) ? null : izuzetak.message };
  }
  if (izuzetak.kod === "KONFLIKT") {
    const poruka = izuzetak.message;
    if (poruka.includes("email")) return { poljima: { email: poruka }, forme: null };
    if (poruka.includes("GitHub")) return { poljima: { githubKorisnickoIme: poruka }, forme: null };
  }
  return { poljima: {}, forme: izuzetak.message };
}

export default function Registracija() {
  const { korisnik, ucitava, registracija } = useAutentifikacija();
  const router = useRouter();
  const [podaci, setPodaci] = useState<Podaci>(prazno);
  const [greske, setGreske] = useState<Greske<Polje>>({});
  const [greskaForme, setGreskaForme] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);
  // Polja se proveravaju dok se kuca tek posle prvog pokusaja slanja.
  const [pokusano, setPokusano] = useState(false);

  useEffect(() => {
    if (!ucitava && korisnik && !salje) router.replace("/panel");
  }, [ucitava, korisnik, salje, router]);

  const promeni = (polje: Polje) => (dogadjaj: { target: { value: string } }) => {
    const novi = { ...podaci, [polje]: dogadjaj.target.value };
    setPodaci(novi);
    if (pokusano) setGreske(proveri(novi));
  };

  const posalji = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    setPokusano(true);
    const nove = proveri(podaci);
    setGreske(nove);
    setGreskaForme(null);
    if (imaGresaka(nove)) return;

    setSalje(true);
    try {
      await registracija({
        ime: podaci.ime.trim(),
        prezime: podaci.prezime.trim(),
        email: podaci.email.trim(),
        lozinka: podaci.lozinka,
        ...(podaci.githubKorisnickoIme.trim() && { githubKorisnickoIme: podaci.githubKorisnickoIme.trim() }),
      });
      router.replace("/panel");
    } catch (izuzetak) {
      const { poljima, forme } =
        izuzetak instanceof GreskaApi ? greskeSaServera(izuzetak) : { poljima: {}, forme: "Registracija nije uspela." };
      setGreske(poljima);
      setGreskaForme(forme);
      setSalje(false);
    }
  };

  if (ucitava || (korisnik && !salje)) return <Ucitavanje />;

  return (
    <OkvirForme
      naslov="Registracija"
      opis="Nalog se pravi sa ulogom studenta. Nastavnicima ulogu dodeljuje administrator."
      podnozje={
        <>
          Vec imate nalog?{" "}
          <Link href="/prijava" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Prijavite se
          </Link>
        </>
      }
    >
      <form onSubmit={posalji} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <PoljeZaUnos oznaka="Ime" autoComplete="given-name" value={podaci.ime} onChange={promeni("ime")} greska={greske.ime} obavezno autoFocus />
          <PoljeZaUnos oznaka="Prezime" autoComplete="family-name" value={podaci.prezime} onChange={promeni("prezime")} greska={greske.prezime} obavezno />
        </div>
        <PoljeZaUnos oznaka="Email" type="email" autoComplete="email" value={podaci.email} onChange={promeni("email")} greska={greske.email} obavezno />
        <PoljeZaUnos
          oznaka="Lozinka"
          type="password"
          autoComplete="new-password"
          value={podaci.lozinka}
          onChange={promeni("lozinka")}
          greska={greske.lozinka}
          opis={`Najmanje ${MIN_DUZINA_LOZINKE} znakova.`}
          obavezno
        />
        <PoljeZaUnos
          oznaka="Ponovite lozinku"
          type="password"
          autoComplete="new-password"
          value={podaci.ponovljenaLozinka}
          onChange={promeni("ponovljenaLozinka")}
          greska={greske.ponovljenaLozinka}
          obavezno
        />
        <PoljeZaUnos
          oznaka="GitHub korisnicko ime"
          autoComplete="username"
          value={podaci.githubKorisnickoIme}
          onChange={promeni("githubKorisnickoIme")}
          greska={greske.githubKorisnickoIme}
          opis="Opciono, moze i kasnije u profilu. Bez njega se vasi komitovi ne racunaju u doprinos tima."
        />
        <GreskaForme poruka={greskaForme} />
        <Dugme type="submit" ucitava={salje} className="w-full">
          Napravi nalog
        </Dugme>
      </form>
    </OkvirForme>
  );
}
