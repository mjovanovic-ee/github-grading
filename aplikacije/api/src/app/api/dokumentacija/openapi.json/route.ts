import { obradiZahtev } from "@/odgovori";
import { ucitajSpecifikaciju } from "@/openapi/specifikacija";

// Sirova OpenAPI specifikacija (bez omotaca { uspeh, podaci }, jer je citaju alati poput Swagger UI-ja).
export const GET = obradiZahtev(async () => Response.json(await ucitajSpecifikaciju()));
