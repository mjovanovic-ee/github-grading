import { z } from "zod";
import { semaPaginacije } from "./zajednicko";

export const semaPredmeta = z.object({
  sifra: z.string().trim().min(1).max(20),
  naziv: z.string().trim().min(1).max(150),
  opis: z.string().trim().max(5000).nullable().optional(),
  skolskaGodina: z
    .string()
    .trim()
    .regex(/^\d{4}\/\d{4}$/, "Skolska godina mora biti u obliku 2026/2027."),
});

export const semaPretragePredmeta = semaPaginacije.extend({
  pretraga: z.string().trim().min(1).optional(),
});

export const semaDodavanjaNastavnika = z.object({
  nastavnikId: z.number().int().positive(),
});

export const semaUpisaStudenta = z.object({
  studentId: z.number().int().positive(),
});

export const semaPretrageStudenata = semaPaginacije.extend({
  pretraga: z.string().trim().min(1).optional(),
});
