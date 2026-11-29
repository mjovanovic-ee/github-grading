// Tipovi odgovora API-ja (aplikacije/api/src/openapi/openapi.yaml).

export type Uloga = "ADMIN" | "NASTAVNIK" | "STUDENT";

export type KodGreske =
  | "NEAUTORIZOVAN"
  | "ZABRANJENO"
  | "NALOG_DEAKTIVIRAN"
  | "NIJE_PRONADJENO"
  | "KONFLIKT"
  | "NEISPRAVNI_PODACI"
  | "GRESKA_GITHUB"
  | "INTERNA_GRESKA"
  | "MREZA"; // samo na klijentu: API nije dostupan

export type DetaljiGreske = { opste: string[]; poPoljima: Record<string, string[] | string> };

export type Stranica<T> = { stavke: T[]; ukupno: number; stranica: number; poStranici: number };

export type Korisnik = {
  id: number;
  email: string;
  ime: string;
  prezime: string;
  uloga: Uloga;
  aktivan: boolean;
  githubKorisnickoIme: string | null;
  datumKreiranja: string;
  datumIzmene: string;
};

export type OsnovniKorisnik = Pick<Korisnik, "id" | "ime" | "prezime" | "email" | "githubKorisnickoIme">;

export type OdgovorPrijave = { token: string; istice: string; korisnik: Korisnik };

export type StatusPrijave = "NA_CEKANJU" | "ODOBRENA" | "ODBIJENA";
export type StatusSinhronizacije = "NIJE_POKRENUTA" | "U_TOKU" | "USPESNA" | "NEUSPESNA";

export type Predmet = {
  id: number;
  sifra: string;
  naziv: string;
  opis: string | null;
  skolskaGodina: string;
  datumKreiranja: string;
  datumIzmene: string;
  nastavnici: { nastavnik: OsnovniKorisnik }[];
  _count: { upisi: number; zadaci: number };
};

export type Upis = { datumUpisa: string; student: OsnovniKorisnik };

export type Kriterijum = {
  id: number;
  zadatakId: number;
  naziv: string;
  opis: string | null;
  maksPoena: number;
  redosled: number;
};

export type Zadatak = {
  id: number;
  predmetId: number;
  naslov: string;
  opis: string;
  rok: string;
  maksVelicinaTima: number;
  datumKreiranja: string;
  datumIzmene: string;
  kriterijumi: Kriterijum[];
  _count: { timovi: number };
  predmet?: { id: number; sifra: string; naziv: string };
};

export type ZadatakStudenta = {
  id: number;
  naslov: string;
  rok: string;
  maksVelicinaTima: number;
  maksPoena: number;
  predmet: { id: number; sifra: string; naziv: string };
  tim: {
    id: number;
    naziv: string;
    brojClanova: number;
    repozitorijum: { id: number; statusPrijave: StatusPrijave; statusSinhronizacije: StatusSinhronizacije } | null;
    ocena: { ukupnoPoena: number } | null;
  } | null;
};

export type Repozitorijum = {
  id: number;
  timId: number;
  vlasnik: string;
  naziv: string;
  adresa: string;
  githubId: string | null;
  statusPrijave: StatusPrijave;
  razlogOdbijanja: string | null;
  datumPrijave: string;
  kasni: boolean;
  pregledaoId: number | null;
  datumPregleda: string | null;
  statusSinhronizacije: StatusSinhronizacije;
  poslednjaSinhronizacija: string | null;
  greskaSinhronizacije: string | null;
};

export type PrijavaRepozitorijuma = Repozitorijum & {
  tim: {
    id: number;
    naziv: string;
    zadatak: { id: number; naslov: string; rok: string; predmet: { id: number; sifra: string; naziv: string } };
  };
};

export type ClanTima = { datumPridruzivanja: string; korisnik: OsnovniKorisnik };

export type TimZaStudente = { id: number; naziv: string; clanovi: ClanTima[] };

export type Tim = TimZaStudente & {
  zadatakId: number;
  datumKreiranja: string;
  kreirao: OsnovniKorisnik;
  repozitorijum: {
    id: number;
    adresa: string;
    statusPrijave: StatusPrijave;
    kasni: boolean;
    statusSinhronizacije: StatusSinhronizacije;
  } | null;
  ocena: { status: "NACRT" | "OBJAVLJENA"; ukupnoPoena: number } | null;
  zadatak?: { id: number; naslov: string; rok: string; maksVelicinaTima: number; predmetId: number };
};

export type Rubrika = { kriterijumi: Kriterijum[]; ukupnoPoena: number };

export type Autor = OsnovniKorisnik | null;

export type Komit = {
  id: number;
  repozitorijumId: number;
  hash: string;
  poruka: string;
  autorGithubIme: string | null;
  autorId: number | null;
  dodateLinije: number;
  obrisaneLinije: number;
  vremeKomita: string;
  autor: Autor;
};

export type PullZahtev = {
  id: number;
  broj: number;
  naslov: string;
  stanje: "OTVOREN" | "ZATVOREN" | "SPOJEN";
  autorGithubIme: string;
  autorId: number | null;
  datumOtvaranja: string;
  datumSpajanja: string | null;
  datumZatvaranja: string | null;
  autor: Autor;
};

export type Tiket = {
  id: number;
  broj: number;
  naslov: string;
  stanje: "OTVOREN" | "ZATVOREN";
  autorGithubIme: string;
  autorId: number | null;
  datumOtvaranja: string;
  datumZatvaranja: string | null;
  autor: Autor;
};

export type StavkaDoprinosa = {
  komitovi: number;
  udeoKomitova: number;
  dodateLinije: number;
  obrisaneLinije: number;
  pullZahtevi: { ukupno: number; spojeni: number };
  tiketi: { ukupno: number; zatvoreni: number };
};

export type Doprinos = {
  repozitorijum: { id: number; adresa: string; statusSinhronizacije: StatusSinhronizacije; poslednjaSinhronizacija: string | null };
  period: { od: string | null; do: string | null };
  ukupnoKomitova: number;
  clanovi: (StavkaDoprinosa & { korisnik: OsnovniKorisnik })[];
  ostaliAutori: (StavkaDoprinosa & { githubIme: string })[];
};

export type RezultatSinhronizacije = {
  repozitorijum: Repozitorijum;
  povuceno: { komitovi: number; pullZahtevi: number; tiketi: number };
};

export type Ocena = {
  id: number;
  timId: number;
  ocenioId: number;
  status: "NACRT" | "OBJAVLJENA";
  ukupnoPoena: number;
  maksPoena: number;
  datumObjave: string | null;
  datumKreiranja: string;
  datumIzmene: string;
  ocenio: OsnovniKorisnik;
  stavke: { kriterijum: { id: number; naziv: string; maksPoena: number; redosled: number }; poeni: number }[];
  neocenjeniKriterijumi: { id: number; naziv: string; maksPoena: number }[];
};

export type Komentar = {
  id: number;
  timId: number;
  autorId: number;
  sadrzaj: string;
  datumKreiranja: string;
  datumIzmene: string;
  autor: OsnovniKorisnik;
};
