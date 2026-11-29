import type { Uloga } from "./api";

// Nazivi vrednosti iz API-ja kako se prikazuju korisniku.
export const naziviUloga: Record<Uloga, string> = {
  ADMIN: "Administrator",
  NASTAVNIK: "Nastavnik",
  STUDENT: "Student",
};

export const naziviStatusa: Record<string, string> = {
  NA_CEKANJU: "Na cekanju",
  ODOBRENA: "Odobrena",
  ODBIJENA: "Odbijena",
  NIJE_POKRENUTA: "Nije pokrenuta",
  U_TOKU: "U toku",
  USPESNA: "Uspesna",
  NEUSPESNA: "Neuspesna",
  NACRT: "Nacrt",
  OBJAVLJENA: "Objavljena",
  OTVOREN: "Otvoren",
  ZATVOREN: "Zatvoren",
  SPOJEN: "Spojen",
};
