import { z } from "zod";
import { semaPaginacije } from "./zajednicko";

const email = z.string().trim().toLowerCase().max(191).pipe(z.email("Email nije ispravan."));
const ime = z.string().trim().min(1, "Polje je obavezno.").max(100);
// Pravila GitHub-a: slova, brojevi i crtice (ne na pocetku/kraju, ne dve zaredom), najvise 39 znakova.
const githubKorisnickoIme = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/, "GitHub korisnicko ime nije ispravno.");

export const semaRegistracije = z.object({
  email,
  // bcrypt koristi najvise 72 bajta lozinke.
  lozinka: z.string().min(8, "Lozinka mora imati najmanje 8 znakova.").max(72),
  ime,
  prezime: ime,
  githubKorisnickoIme: githubKorisnickoIme.optional(),
});

export const semaPrijave = z.object({
  email,
  lozinka: z.string().min(1, "Polje je obavezno."),
});

export const semaIzmeneProfila = z
  .object({
    ime: ime.optional(),
    prezime: ime.optional(),
    githubKorisnickoIme: githubKorisnickoIme.nullable().optional(),
  })
  .refine((podaci) => Object.keys(podaci).length > 0, "Posaljite bar jedno polje za izmenu.");

export const semaIzmeneKorisnika = z
  .object({
    uloga: z.enum(["ADMIN", "NASTAVNIK", "STUDENT"]).optional(),
    aktivan: z.boolean().optional(),
  })
  .refine((podaci) => Object.keys(podaci).length > 0, "Posaljite bar jedno polje za izmenu.");

export const semaPretrageKorisnika = semaPaginacije.extend({
  uloga: z.enum(["ADMIN", "NASTAVNIK", "STUDENT"]).optional(),
  pretraga: z.string().trim().min(1).optional(),
});
