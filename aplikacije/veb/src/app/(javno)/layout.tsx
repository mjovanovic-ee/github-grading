import type { ReactNode } from "react";
import { JavnoZaglavlje } from "@/komponente/JavnoZaglavlje";

// Javni deo: pocetna, prijava i registracija.
export default function JavniRaspored({ children }: { children: ReactNode }) {
  return (
    <>
      <JavnoZaglavlje />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
