import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Varijanta = "primarno" | "sekundarno" | "opasno" | "tiho";
type Velicina = "malo" | "srednje";

const stiloviVarijanti: Record<Varijanta, string> = {
  primarno: "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400",
  sekundarno:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800",
  opasno: "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400",
  tiho: "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
};

const stiloviVelicina: Record<Velicina, string> = {
  malo: "px-2.5 py-1 text-sm",
  srednje: "px-4 py-2 text-sm",
};

type Svojstva = ButtonHTMLAttributes<HTMLButtonElement> & {
  varijanta?: Varijanta;
  velicina?: Velicina;
  ucitava?: boolean; // prikazuje indikator i onemogucava ponovni klik
  href?: string; // ako je zadat, dugme je link
  children: ReactNode;
};

export function Dugme({
  varijanta = "primarno",
  velicina = "srednje",
  ucitava = false,
  href,
  disabled,
  className = "",
  type = "button",
  children,
  ...ostalo
}: Svojstva) {
  const klase = `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${stiloviVarijanti[varijanta]} ${stiloviVelicina[velicina]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={klase}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled || ucitava} aria-busy={ucitava || undefined} className={klase} {...ostalo}>
      {ucitava && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}
