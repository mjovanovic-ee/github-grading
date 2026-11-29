import { z } from "zod";
import { GreskaApi } from "@/odgovori";

export const semaPaginacije = z.object({
  stranica: z.coerce.number().int().min(1).default(1),
  poStranici: z.coerce.number().int().min(1).max(100).default(20),
});

export type Paginacija = z.infer<typeof semaPaginacije>;

export function prismaPaginacija({ stranica, poStranici }: Paginacija) {
  return { skip: (stranica - 1) * poStranici, take: poStranici };
}

export function stranicaRezultata<T>(stavke: T[], ukupno: number, { stranica, poStranici }: Paginacija) {
  return { stavke, ukupno, stranica, poStranici };
}

// Parametri upita (?kljuc=vrednost) kao objekat za Zod.
export function parametriUpita(zahtev: Request) {
  return Object.fromEntries(new URL(zahtev.url).searchParams);
}

// Pretvara :id iz putanje u broj; neispravna vrednost znaci da zapis ne postoji.
export function procitajId(vrednost: string) {
  const id = Number(vrednost);
  if (!Number.isInteger(id) || id < 1) {
    throw new GreskaApi("NIJE_PRONADJENO", "Trazeni zapis ne postoji.");
  }
  return id;
}
