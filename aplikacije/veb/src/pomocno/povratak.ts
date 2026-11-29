// Adresa za povratak posle prijave; dozvoljene su samo putanje unutar aplikacije
// (npr. "/zadaci/3"), a ne "//drugi-sajt.com" ili "https://...", da link ne bi vodio van sajta.
export function bezbedanPovratak(vrednost: string | null, podrazumevano = "/panel") {
  if (!vrednost || !vrednost.startsWith("/") || vrednost.startsWith("//") || vrednost.startsWith("/\\")) {
    return podrazumevano;
  }
  return vrednost;
}
