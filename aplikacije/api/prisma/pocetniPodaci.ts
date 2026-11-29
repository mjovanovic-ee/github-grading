// Pocetni podaci za razvoj: admin, nastavnici, studenti, predmet, zadatak sa rubrikom i timovi.
// Skripta je idempotentna: moze se pokretati vise puta bez pravljenja duplikata.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/baza/klijent";
import { Uloga } from "../src/generisano/prisma/client";

const POCETNA_LOZINKA = "Lozinka123!";

const korisnici = [
  { email: "admin@ocenjivanje.rs", ime: "Admin", prezime: "Sistema", uloga: Uloga.ADMIN },
  { email: "marko.petrovic@ocenjivanje.rs", ime: "Marko", prezime: "Petrovic", uloga: Uloga.NASTAVNIK },
  { email: "jelena.nikolic@ocenjivanje.rs", ime: "Jelena", prezime: "Nikolic", uloga: Uloga.NASTAVNIK },
  { email: "ana.jovanovic@student.rs", ime: "Ana", prezime: "Jovanovic", uloga: Uloga.STUDENT },
  { email: "nikola.ilic@student.rs", ime: "Nikola", prezime: "Ilic", uloga: Uloga.STUDENT },
  { email: "milica.markovic@student.rs", ime: "Milica", prezime: "Markovic", uloga: Uloga.STUDENT },
  { email: "stefan.djordjevic@student.rs", ime: "Stefan", prezime: "Djordjevic", uloga: Uloga.STUDENT },
];

const kriterijumi = [
  { naziv: "Funkcionalnost", opis: "Implementirane funkcionalnosti u skladu sa zahtevima.", maksPoena: 40 },
  { naziv: "Kvalitet koda", opis: "Citljivost, struktura i organizacija koda.", maksPoena: 25 },
  { naziv: "Dokumentacija", opis: "Kompletnost i jasnoca projektne dokumentacije.", maksPoena: 20 },
  { naziv: "Doprinos tima", opis: "Ravnomeran doprinos clanova kroz komitove, pull zahteve i tikete.", maksPoena: 15 },
];

const timovi = [
  { naziv: "Tim Alfa", clanovi: ["ana.jovanovic@student.rs", "nikola.ilic@student.rs"] },
  { naziv: "Tim Beta", clanovi: ["milica.markovic@student.rs", "stefan.djordjevic@student.rs"] },
];

async function napraviKorisnike() {
  const lozinkaHash = await bcrypt.hash(POCETNA_LOZINKA, 10);
  const poEmailu = new Map<string, number>();
  for (const korisnik of korisnici) {
    const sacuvan = await prisma.korisnik.upsert({
      where: { email: korisnik.email },
      update: {},
      create: { ...korisnik, lozinkaHash },
    });
    poEmailu.set(korisnik.email, sacuvan.id);
  }
  return poEmailu;
}

async function main() {
  const korisnikId = await napraviKorisnike();
  const id = (email: string) => korisnikId.get(email)!;

  const predmet = await prisma.predmet.upsert({
    where: { sifra: "IT-350" },
    update: {},
    create: {
      sifra: "IT-350",
      naziv: "Internet tehnologije",
      opis: "Projektovanje i implementacija veb aplikacija.",
      skolskaGodina: "2026/2027",
    },
  });

  for (const email of ["marko.petrovic@ocenjivanje.rs", "jelena.nikolic@ocenjivanje.rs"]) {
    await prisma.predmetNastavnik.upsert({
      where: { predmetId_nastavnikId: { predmetId: predmet.id, nastavnikId: id(email) } },
      update: {},
      create: { predmetId: predmet.id, nastavnikId: id(email) },
    });
  }

  const upisao = id("marko.petrovic@ocenjivanje.rs");
  for (const student of korisnici.filter((k) => k.uloga === Uloga.STUDENT)) {
    await prisma.upisNaPredmet.upsert({
      where: { predmetId_studentId: { predmetId: predmet.id, studentId: id(student.email) } },
      update: {},
      create: { predmetId: predmet.id, studentId: id(student.email), upisaoId: upisao },
    });
  }

  const naslovZadatka = "Projekat: MVP veb aplikacija";
  const zadatak =
    (await prisma.zadatak.findFirst({ where: { predmetId: predmet.id, naslov: naslovZadatka } })) ??
    (await prisma.zadatak.create({
      data: {
        predmetId: predmet.id,
        naslov: naslovZadatka,
        opis: "Timski projekat: projektovanje, dokumentacija i implementacija MVP veb aplikacije.",
        rok: new Date("2027-01-31T23:59:00Z"),
        maksVelicinaTima: 3,
        kriterijumi: {
          create: kriterijumi.map((kriterijum, redosled) => ({ ...kriterijum, redosled })),
        },
      },
    }));

  for (const tim of timovi) {
    const kreiraoId = id(tim.clanovi[0]);
    const sacuvanTim = await prisma.tim.upsert({
      where: { zadatakId_naziv: { zadatakId: zadatak.id, naziv: tim.naziv } },
      update: {},
      create: { zadatakId: zadatak.id, naziv: tim.naziv, kreiraoId },
    });
    for (const email of tim.clanovi) {
      await prisma.clanTima.upsert({
        where: { zadatakId_korisnikId: { zadatakId: zadatak.id, korisnikId: id(email) } },
        update: {},
        create: { timId: sacuvanTim.id, zadatakId: zadatak.id, korisnikId: id(email) },
      });
    }
  }

  console.log(`Pocetni podaci su ubaceni. Lozinka za sve korisnike: ${POCETNA_LOZINKA}`);
}

main()
  .catch((greska) => {
    console.error(greska);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
