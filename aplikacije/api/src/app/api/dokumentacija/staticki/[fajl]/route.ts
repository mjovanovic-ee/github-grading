import { readFile } from "node:fs/promises";
import path from "node:path";
import { greska } from "@/odgovori";

type Kontekst = { params: Promise<{ fajl: string }> };

// Fajlovi Swagger UI-ja iz npm paketa swagger-ui-dist; dozvoljeni su samo navedeni.
const FAJLOVI: Record<string, string> = {
  "swagger-ui.css": "text/css; charset=utf-8",
  "swagger-ui-bundle.js": "text/javascript; charset=utf-8",
};

export async function GET(_zahtev: Request, { params }: Kontekst) {
  const { fajl } = await params;
  const tip = FAJLOVI[fajl];
  if (!tip) {
    return greska("NIJE_PRONADJENO", "Trazeni fajl ne postoji.");
  }
  const sadrzaj = await readFile(path.join(process.cwd(), "node_modules/swagger-ui-dist", fajl));
  return new Response(sadrzaj, { headers: { "Content-Type": tip, "Cache-Control": "public, max-age=86400" } });
}
