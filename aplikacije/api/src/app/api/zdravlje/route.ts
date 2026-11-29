import { prisma } from "@/baza/klijent";
import { obradiZahtev, uspeh } from "@/odgovori";

// Provera da li API radi i da li je baza dostupna.
export const GET = obradiZahtev(async () => {
  await prisma.$queryRaw`SELECT 1`;
  return uspeh({ status: "ispravno", baza: "dostupna" });
});
