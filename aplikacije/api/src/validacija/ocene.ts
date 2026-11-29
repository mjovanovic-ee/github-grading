import { z } from "zod";
import { semaPaginacije } from "./zajednicko";

export const semaOcene = z.object({
  stavke: z
    .array(z.object({ kriterijumId: z.number().int().positive(), poeni: z.number().int().min(0) }))
    .refine(
      (stavke) => new Set(stavke.map((s) => s.kriterijumId)).size === stavke.length,
      "Kriterijum se ne sme ponavljati.",
    ),
});

export const semaKomentara = z.object({
  sadrzaj: z.string().trim().min(1).max(5000),
});

export const semaListeKomentara = semaPaginacije;
