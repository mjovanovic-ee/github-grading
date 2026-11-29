"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { GreskaApi } from "@/api/klijent";
import { Dugme } from "@/komponente/Dugme";
import { GreskaForme } from "@/komponente/GreskaForme";
import { OkvirForme } from "@/komponente/OkvirForme";
import { PoljeZaUnos } from "@/komponente/PoljeZaUnos";
import { Ucitavanje } from "@/komponente/Ucitavanje";
import { useAutentifikacija } from "@/kontekst/Autentifikacija";
import { bezbedanPovratak } from "@/pomocno/povratak";
import { OBRAZAC_EMAILA, imaGresaka, type Greske } from "@/pomocno/validacija";

type Polje = "email" | "lozinka";

function FormaPrijave() {
  const { korisnik, ucitava, prijava } = useAutentifikacija();
  const router = useRouter();
  const povratak = bezbedanPovratak(useSearchParams().get("povratak"));

  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [greske, setGreske] = useState<Greske<Polje>>({});
  const [greskaForme, setGreskaForme] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);

  // Vec prijavljen korisnik ne treba da vidi formu.
  useEffect(() => {
    if (!ucitava && korisnik) router.replace(povratak);
  }, [ucitava, korisnik, router, povratak]);

  const posalji = async (dogadjaj: FormEvent) => {
    dogadjaj.preventDefault();
    const nove: Greske<Polje> = {
      email: !email.trim() ? "Unesite email." : !OBRAZAC_EMAILA.test(email.trim()) ? "Email nije ispravan." : undefined,
      lozinka: !lozinka ? "Unesite lozinku." : undefined,
    };
    setGreske(nove);
    setGreskaForme(null);
    if (imaGresaka(nove)) return;

    setSalje(true);
    try {
      await prijava(email.trim(), lozinka);
      router.replace(povratak);
    } catch (izuzetak) {
      setGreskaForme(izuzetak instanceof GreskaApi ? izuzetak.message : "Prijava nije uspela.");
      setSalje(false);
    }
  };

  if (ucitava || korisnik) return <Ucitavanje />;

  return (
    <OkvirForme
      naslov="Prijava"
      opis="Prijavite se nalogom koji ste dobili ili napravili na platformi."
      podnozje={
        <>
          Nemate nalog?{" "}
          <Link href="/registracija" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Registrujte se
          </Link>
        </>
      }
    >
      <form onSubmit={posalji} noValidate className="space-y-4">
        <PoljeZaUnos
          oznaka="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(d) => setEmail(d.target.value)}
          greska={greske.email}
          obavezno
          autoFocus
        />
        <PoljeZaUnos
          oznaka="Lozinka"
          type="password"
          autoComplete="current-password"
          value={lozinka}
          onChange={(d) => setLozinka(d.target.value)}
          greska={greske.lozinka}
          obavezno
        />
        <GreskaForme poruka={greskaForme} />
        <Dugme type="submit" ucitava={salje} className="w-full">
          Prijavi se
        </Dugme>
      </form>
    </OkvirForme>
  );
}

// useSearchParams zahteva Suspense granicu.
export default function Prijava() {
  return (
    <Suspense fallback={<Ucitavanje />}>
      <FormaPrijave />
    </Suspense>
  );
}
