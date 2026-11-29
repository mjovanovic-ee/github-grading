import Link from "next/link";
import type { Predmet } from "@/tipovi/api";
import { Kartica } from "./Kartica";

export function KarticaPredmeta({ predmet }: { predmet: Predmet }) {
  return (
    <Link href={`/predmeti/${predmet.id}`} className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-indigo-500">
      <Kartica className="h-full transition-colors hover:border-indigo-300 dark:hover:border-indigo-700">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          {predmet.sifra} · {predmet.skolskaGodina}
        </p>
        <h3 className="mt-1 font-semibold">{predmet.naziv}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {predmet.nastavnici.map((n) => `${n.nastavnik.ime} ${n.nastavnik.prezime}`).join(", ") || "Bez nastavnika"}
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {predmet._count.upisi} studenata · {predmet._count.zadaci} zadataka
        </p>
      </Kartica>
    </Link>
  );
}
