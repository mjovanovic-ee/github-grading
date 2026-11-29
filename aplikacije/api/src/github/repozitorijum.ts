import { GreskaApi } from "@/odgovori";
import { githubKlijent, statusGithubGreske } from "./klijent";
import { porukaAkoJePrevelik } from "./velicina";

// Prihvata https://github.com/vlasnik/naziv (sa ili bez .git i zavrsne kose crte).
const OBRAZAC_ADRESE = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(?:\.git)?\/?$/;

export function procitajAdresu(adresa: string) {
  const poklapanje = OBRAZAC_ADRESE.exec(adresa.trim());
  if (!poklapanje) {
    throw new GreskaApi("NEISPRAVNI_PODACI", "Adresa mora biti u obliku https://github.com/vlasnik/naziv.");
  }
  return { vlasnik: poklapanje[1], naziv: poklapanje[2] };
}

// Proverava na GitHub-u da repozitorijum postoji i da je javan; vraca podatke onako kako ih GitHub cuva.
export async function proveriRepozitorijumNaGithubu(adresa: string) {
  const { vlasnik, naziv } = procitajAdresu(adresa);
  try {
    const { data } = await githubKlijent().rest.repos.get({ owner: vlasnik, repo: naziv });
    if (data.private) {
      throw new GreskaApi("NEISPRAVNI_PODACI", "Repozitorijum mora biti javan.");
    }
    const prevelik = await porukaAkoJePrevelik(data.owner.login, data.name);
    if (prevelik) {
      throw new GreskaApi("NEISPRAVNI_PODACI", prevelik);
    }
    return { vlasnik: data.owner.login, naziv: data.name, adresa: data.html_url, githubId: BigInt(data.id) };
  } catch (izuzetak) {
    if (izuzetak instanceof GreskaApi) {
      throw izuzetak;
    }
    if (statusGithubGreske(izuzetak) === 404) {
      throw new GreskaApi("NEISPRAVNI_PODACI", "Repozitorijum ne postoji na GitHub-u ili nije javan.");
    }
    throw new GreskaApi("GRESKA_GITHUB", "GitHub trenutno nije dostupan. Pokusajte ponovo.");
  }
}
