import { z } from "zod";
import { semaPaginacije } from "./zajednicko";

export const semaPrijaveRepozitorijuma = z.object({
  adresa: z.string().trim().min(1).max(255),
});

export const semaPregleda = z
  .object({
    statusPrijave: z.enum(["ODOBRENA", "ODBIJENA"]),
    razlogOdbijanja: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((p) => p.statusPrijave !== "ODBIJENA" || p.razlogOdbijanja, {
    message: "Razlog odbijanja je obavezan.",
    path: ["razlogOdbijanja"],
  });

const datum = z.iso
  .datetime({ offset: true, message: "Datum mora biti u ISO formatu (npr. 2027-01-31T00:00:00Z)." })
  .transform((vrednost) => new Date(vrednost));

export const semaPerioda = z.object({ od: datum.optional(), do: datum.optional() });

export const semaPretrageMetrika = semaPaginacije.extend({
  autorId: z.coerce.number().int().positive().optional(),
  od: datum.optional(),
  do: datum.optional(),
});

export const semaPretragePullZahteva = semaPretrageMetrika.extend({
  stanje: z.enum(["OTVOREN", "ZATVOREN", "SPOJEN"]).optional(),
});

export const semaPretrageTiketa = semaPretrageMetrika.extend({
  stanje: z.enum(["OTVOREN", "ZATVOREN"]).optional(),
});

export const semaPretragePrijava = semaPaginacije.extend({
  statusPrijave: z.enum(["NA_CEKANJU", "ODOBRENA", "ODBIJENA"]).optional(),
});
