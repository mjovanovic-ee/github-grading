const formatDatuma = new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "short", year: "numeric" });
const formatDatumaIVremena = new Intl.DateTimeFormat("sr-Latn-RS", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatirajDatum = (vrednost: string | Date) => formatDatuma.format(new Date(vrednost));
export const formatirajDatumIVreme = (vrednost: string | Date) => formatDatumaIVremena.format(new Date(vrednost));

// "za 3 dana", "za 5 sati", "pre 2 dana" - za kratak prikaz roka.
export function relativnoVreme(vrednost: string | Date, sada = Date.now()) {
  const razlika = new Date(vrednost).getTime() - sada;
  const apsolutno = Math.abs(razlika);
  const sati = Math.round(apsolutno / 3_600_000);
  const dani = Math.round(apsolutno / 86_400_000);
  const tekst = sati < 1 ? "manje od sat vremena" : sati < 48 ? `${sati} ${sati === 1 ? "sat" : sati < 5 ? "sata" : "sati"}` : `${dani} dana`;
  return razlika >= 0 ? `za ${tekst}` : `pre ${tekst}`;
}

// Vrednost za <input type="datetime-local"> (lokalno vreme, bez zone) i nazad u ISO za API.
export function zaPoljeDatuma(vrednost: string | Date) {
  const d = new Date(vrednost);
  const dvocifreno = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dvocifreno(d.getMonth() + 1)}-${dvocifreno(d.getDate())}T${dvocifreno(d.getHours())}:${dvocifreno(d.getMinutes())}`;
}
export const izPoljaDatuma = (vrednost: string) => new Date(vrednost).toISOString();
