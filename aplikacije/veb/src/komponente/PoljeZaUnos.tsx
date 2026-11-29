"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const stilPolja =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-offset-0 focus:outline-indigo-500 disabled:opacity-60 dark:bg-slate-900 dark:text-slate-100";
const stilIvice = (greska?: string) =>
  greska ? "border-red-500 dark:border-red-400" : "border-slate-300 dark:border-slate-700";

type Okvir = { oznaka: string; greska?: string; opis?: ReactNode; obavezno?: boolean };

// Zajednicki okvir: oznaka, polje, opis i poruka o gresci (povezani preko aria atributa).
function OkvirPolja({
  id,
  oznaka,
  greska,
  opis,
  obavezno,
  children,
}: Okvir & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {oznaka}
        {obavezno && <span className="ml-0.5 text-red-600 dark:text-red-400" aria-hidden>*</span>}
      </label>
      {children}
      {opis && !greska && (
        <p id={`${id}-opis`} className="text-xs text-slate-500 dark:text-slate-400">
          {opis}
        </p>
      )}
      {greska && (
        <p id={`${id}-greska`} className="text-xs text-red-600 dark:text-red-400">
          {greska}
        </p>
      )}
    </div>
  );
}

const opisano = (id: string, greska?: string, opis?: ReactNode) =>
  greska ? `${id}-greska` : opis ? `${id}-opis` : undefined;

// Polje za tekst, email, lozinku, broj ili datum; lozinka ima dugme za prikaz/skrivanje.
export function PoljeZaUnos({ oznaka, greska, opis, obavezno, type = "text", className = "", ...ostalo }: Okvir & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [prikaziLozinku, setPrikaziLozinku] = useState(false);
  const jeLozinka = type === "password";

  return (
    <OkvirPolja id={id} oznaka={oznaka} greska={greska} opis={opis} obavezno={obavezno}>
      <div className="relative">
        <input
          id={id}
          type={jeLozinka && prikaziLozinku ? "text" : type}
          required={obavezno}
          aria-invalid={greska ? true : undefined}
          aria-describedby={opisano(id, greska, opis)}
          className={`${stilPolja} ${stilIvice(greska)} ${jeLozinka ? "pr-20" : ""} ${className}`}
          {...ostalo}
        />
        {jeLozinka && (
          <button
            type="button"
            onClick={() => setPrikaziLozinku((p) => !p)}
            className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {prikaziLozinku ? "Sakrij" : "Prikazi"}
          </button>
        )}
      </div>
    </OkvirPolja>
  );
}

export function PoljeZaTekst({ oznaka, greska, opis, obavezno, className = "", ...ostalo }: Okvir & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <OkvirPolja id={id} oznaka={oznaka} greska={greska} opis={opis} obavezno={obavezno}>
      <textarea
        id={id}
        rows={4}
        required={obavezno}
        aria-invalid={greska ? true : undefined}
        aria-describedby={opisano(id, greska, opis)}
        className={`${stilPolja} ${stilIvice(greska)} ${className}`}
        {...ostalo}
      />
    </OkvirPolja>
  );
}

export function PoljeZaIzbor({
  oznaka,
  greska,
  opis,
  obavezno,
  opcije,
  className = "",
  ...ostalo
}: Okvir & SelectHTMLAttributes<HTMLSelectElement> & { opcije: { vrednost: string; naziv: string }[] }) {
  const id = useId();
  return (
    <OkvirPolja id={id} oznaka={oznaka} greska={greska} opis={opis} obavezno={obavezno}>
      <select
        id={id}
        required={obavezno}
        aria-invalid={greska ? true : undefined}
        aria-describedby={opisano(id, greska, opis)}
        className={`${stilPolja} ${stilIvice(greska)} ${className}`}
        {...ostalo}
      >
        {opcije.map((o) => (
          <option key={o.vrednost} value={o.vrednost}>
            {o.naziv}
          </option>
        ))}
      </select>
    </OkvirPolja>
  );
}
