import { z } from "zod";

export const semaZadatka = z.object({
  naslov: z.string().trim().min(1).max(200),
  opis: z.string().trim().min(1).max(10000),
  rok: z.iso
    .datetime({ offset: true, message: "Rok mora biti datum i vreme u ISO formatu (npr. 2027-01-31T23:59:00Z)." })
    .transform((vrednost) => new Date(vrednost)),
  maksVelicinaTima: z.number().int().min(1).max(10),
});

export const semaRubrike = z.object({
  kriterijumi: z
    .array(
      z.object({
        naziv: z.string().trim().min(1).max(150),
        opis: z.string().trim().max(2000).nullable().optional(),
        maksPoena: z.number().int().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20),
});
