// Provere u formama pre slanja (ista pravila kao na API-ju), da korisnik odmah vidi gresku.

export const OBRAZAC_EMAILA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Pravila GitHub-a: slova, brojevi i crtice (ne na pocetku/kraju, ne dve zaredom), najvise 39 znakova.
export const OBRAZAC_GITHUB_IMENA = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export const MIN_DUZINA_LOZINKE = 8;
export const MAKS_DUZINA_LOZINKE = 72;

export type Greske<K extends string> = Partial<Record<K, string>>;

export const imaGresaka = (greske: Record<string, string | undefined>) => Object.values(greske).some(Boolean);
