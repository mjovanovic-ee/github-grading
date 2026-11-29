// Opsta greska forme (npr. "Pogresan email ili lozinka"), iznad dugmeta za slanje.
export function GreskaForme({ poruka }: { poruka?: string | null }) {
  if (!poruka) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
      {poruka}
    </p>
  );
}
