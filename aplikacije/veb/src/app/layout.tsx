import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AutentifikacijaProvajder } from "@/kontekst/Autentifikacija";
import { ObavestenjaProvajder } from "@/kontekst/Obavestenja";
import { KOLACIC_TEME } from "@/kontekst/kolacicTeme";
import { TemaProvajder } from "@/kontekst/Tema";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Ocenjivanje projekata", template: "%s | Ocenjivanje projekata" },
  description: "Platforma za pregled i ocenjivanje studentskih projekata sa GitHub integracijom.",
};

export default async function KorenskiRaspored({ children }: { children: ReactNode }) {
  // Izabrana tema iz kolacica; bez izbora klasa izostaje i tema prati podesavanje sistema (CSS).
  const tema = (await cookies()).get(KOLACIC_TEME)?.value;
  const klasaTeme = tema === "tamna" || tema === "svetla" ? tema : undefined;

  return (
    <html lang="sr" className={klasaTeme}>
      <body>
        <TemaProvajder>
          <ObavestenjaProvajder>
            <AutentifikacijaProvajder>{children}</AutentifikacijaProvajder>
          </ObavestenjaProvajder>
        </TemaProvajder>
      </body>
    </html>
  );
}
