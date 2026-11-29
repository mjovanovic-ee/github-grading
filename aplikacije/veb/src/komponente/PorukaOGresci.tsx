import type { GreskaApi } from "@/api/klijent";
import { Dugme } from "./Dugme";

// Ponovni pokusaj nema smisla kada zapis ne postoji ili korisnik nema pristup.
const KONACNE_GRESKE = ["NIJE_PRONADJENO", "ZABRANJENO"];

// Prikaz greske pri ucitavanju, uz dugme za ponovni pokusaj.
export function PorukaOGresci({ greska, ponovo }: { greska: GreskaApi; ponovo?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
    >
      <span>{greska.message}</span>
      {ponovo && !KONACNE_GRESKE.includes(greska.kod) && (
        <Dugme varijanta="sekundarno" velicina="malo" onClick={ponovo}>
          Pokusaj ponovo
        </Dugme>
      )}
    </div>
  );
}
