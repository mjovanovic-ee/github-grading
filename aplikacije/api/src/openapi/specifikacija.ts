import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

let specifikacija: unknown;

// Specifikacija se pise u YAML-u (citljivije), a Swagger UI-ju se salje kao JSON.
// U razvoju se fajl cita pri svakom zahtevu, da bi izmene bile odmah vidljive.
export async function ucitajSpecifikaciju() {
  if (specifikacija && process.env.NODE_ENV === "production") {
    return specifikacija;
  }
  specifikacija = parse(await readFile(path.join(process.cwd(), "src/openapi/openapi.yaml"), "utf8"));
  return specifikacija;
}
