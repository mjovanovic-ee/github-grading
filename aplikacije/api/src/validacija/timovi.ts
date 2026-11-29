import { z } from "zod";
import { semaPaginacije } from "./zajednicko";

const naziv = z.string().trim().min(1).max(100);

export const semaTima = z.object({
  naziv,
  // Ostali clanovi; autor tima se dodaje automatski.
  clanovi: z
    .array(z.number().int().positive())
    .max(9)
    .refine((idjevi) => new Set(idjevi).size === idjevi.length, "Clanovi se ne smeju ponavljati.")
    .default([]),
});

export const semaIzmeneTima = z.object({ naziv });

export const semaDodavanjaClana = z.object({
  korisnikId: z.number().int().positive(),
});

export const semaPretrage = semaPaginacije.extend({
  pretraga: z.string().trim().min(1).optional(),
});
