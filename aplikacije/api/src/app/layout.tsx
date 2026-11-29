// Next.js zahteva korenski raspored; API aplikacija nema stranice.
export default function KorenskiRaspored({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr">
      <body>{children}</body>
    </html>
  );
}
