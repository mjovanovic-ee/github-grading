"use client";

import type { ReactNode } from "react";
import { Dugme } from "./Dugme";
import { ModalniProzor } from "./ModalniProzor";

type Svojstva = {
  otvoren: boolean;
  naslov: string;
  children: ReactNode;
  tekstPotvrde: string;
  naPotvrdu: () => void;
  naOtkazivanje: () => void;
  salje?: boolean;
};

// Potvrda opasne akcije (brisanje, ispis, deaktivacija) pre slanja na API.
export function ModalPotvrde({ otvoren, naslov, children, tekstPotvrde, naPotvrdu, naOtkazivanje, salje }: Svojstva) {
  return (
    <ModalniProzor
      otvoren={otvoren}
      naZatvaranje={naOtkazivanje}
      naslov={naslov}
      podnozje={
        <>
          <Dugme varijanta="sekundarno" onClick={naOtkazivanje}>
            Otkazi
          </Dugme>
          <Dugme varijanta="opasno" onClick={naPotvrdu} ucitava={salje}>
            {tekstPotvrde}
          </Dugme>
        </>
      }
    >
      <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div>
    </ModalniProzor>
  );
}
