import type { ReactNode } from "react";
import { ZasticenaOblast } from "@/komponente/ZasticenaOblast";

// Administratorski deo: samo za ulogu ADMIN (API isto proverava pravo na svaku akciju).
export default function RasporedAdmina({ children }: { children: ReactNode }) {
  return <ZasticenaOblast uloge={["ADMIN"]}>{children}</ZasticenaOblast>;
}
