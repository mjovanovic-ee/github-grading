import { NextResponse, type NextRequest } from "next/server";

// Dozvoljavamo pozive API-ja samo iz veb aplikacije (CORS).
const dozvoljenoPorekla = (process.env.VEB_ADRESA ?? "http://localhost:4000").split(",");

const zaglavljaCors = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

export function proxy(zahtev: NextRequest) {
  const poreklo = zahtev.headers.get("origin") ?? "";
  const zaglavlja: Record<string, string> = dozvoljenoPorekla.includes(poreklo)
    ? { ...zaglavljaCors, "Access-Control-Allow-Origin": poreklo, Vary: "Origin" }
    : {};

  if (zahtev.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: zaglavlja });
  }

  const odgovor = NextResponse.next();
  for (const [naziv, vrednost] of Object.entries(zaglavlja)) {
    odgovor.headers.set(naziv, vrednost);
  }
  return odgovor;
}

export const config = {
  matcher: "/api/:putanja*",
};
