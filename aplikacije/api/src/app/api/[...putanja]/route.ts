import { greska } from "@/odgovori";

// Nepostojece rute vracaju JSON gresku umesto podrazumevane HTML stranice.
function nepostojecaRuta() {
  return greska("NIJE_PRONADJENO", "Trazena ruta ne postoji.");
}

export const GET = nepostojecaRuta;
export const POST = nepostojecaRuta;
export const PUT = nepostojecaRuta;
export const PATCH = nepostojecaRuta;
export const DELETE = nepostojecaRuta;
