import type { ReactNode } from "react";
import { Navigacija } from "@/komponente/Navigacija";
import { ZasticenaOblast } from "@/komponente/ZasticenaOblast";

// Deo aplikacije za prijavljene korisnike.
export default function RasporedAplikacije({ children }: { children: ReactNode }) {
  return (
    <ZasticenaOblast>
      <Navigacija />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </ZasticenaOblast>
  );
}
