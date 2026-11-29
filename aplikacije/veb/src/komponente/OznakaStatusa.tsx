import { naziviStatusa } from "@/tipovi/nazivi";

type Ton = "neutralno" | "upozorenje" | "uspeh" | "greska" | "info";

const tonStatusa: Record<string, Ton> = {
  NA_CEKANJU: "upozorenje",
  ODOBRENA: "uspeh",
  ODBIJENA: "greska",
  NIJE_POKRENUTA: "neutralno",
  U_TOKU: "info",
  USPESNA: "uspeh",
  NEUSPESNA: "greska",
  NACRT: "upozorenje",
  OBJAVLJENA: "uspeh",
  OTVOREN: "info",
  ZATVOREN: "neutralno",
  SPOJEN: "uspeh",
};

const stiloviTona: Record<Ton, string> = {
  neutralno: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  upozorenje: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  uspeh: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  greska: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  info: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
};

// Prikazuje status iz API-ja (npr. NA_CEKANJU) kao obojenu oznaku sa citljivim nazivom.
export function OznakaStatusa({ status, tekst }: { status: string; tekst?: string }) {
  const ton = tonStatusa[status] ?? "neutralno";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${stiloviTona[ton]}`}>
      {tekst ?? naziviStatusa[status] ?? status}
    </span>
  );
}
