// Pokazatelj ucitavanja; `tekst` se cita i citacima ekrana.
export function Ucitavanje({ tekst = "Ucitavanje..." }: { tekst?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-slate-500 dark:text-slate-400">
      <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
      <span>{tekst}</span>
    </div>
  );
}
