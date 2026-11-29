import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generisano/prisma/client";

const adresaBaze = process.env.DATABASE_URL;
if (!adresaBaze) {
  throw new Error("Nedostaje promenljiva okruzenja DATABASE_URL.");
}

function napraviKlijenta() {
  return new PrismaClient({
    adapter: new PrismaMariaDb(adresaBaze!),
    // Hes lozinke se nikad ne vraca iz upita, osim kad se izricito trazi (prijava).
    omit: { korisnik: { lozinkaHash: true } },
  });
}

// U razvoju Next.js ponovo ucitava module, pa klijent cuvamo globalno da ne bismo otvarali nove konekcije.
const globalno = globalThis as unknown as { prisma?: ReturnType<typeof napraviKlijenta> };

export const prisma = globalno.prisma ?? napraviKlijenta();

if (process.env.NODE_ENV !== "production") {
  globalno.prisma = prisma;
}
