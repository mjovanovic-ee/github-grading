import { prisma } from "@/baza/klijent";
import type { Repozitorijum } from "@/generisano/prisma/client";
import { GreskaApi } from "@/odgovori";
import { githubKlijent } from "./klijent";
import { porukaAkoJePrevelik } from "./velicina";

type KomitSaGithuba = {
  oid: string;
  message: string;
  additions: number;
  deletions: number;
  committedDate: string;
  author: { user: { login: string } | null } | null;
};

type StranaIstorije = {
  repository: {
    defaultBranchRef: {
      target: { history?: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: KomitSaGithuba[] } };
    } | null;
  } | null;
};

// GraphQL vraca i broj izmenjenih linija za 100 komitova u jednom zahtevu (REST bi trazio zahtev po komitu).
const UPIT_ISTORIJE = `
  query ($vlasnik: String!, $naziv: String!, $posle: String) {
    repository(owner: $vlasnik, name: $naziv) {
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: 100, after: $posle) {
              pageInfo { hasNextPage endCursor }
              nodes { oid message additions deletions committedDate author { user { login } } }
            }
          }
        }
      }
    }
  }`;

async function povuciKomitove(vlasnik: string, naziv: string) {
  const komitovi: KomitSaGithuba[] = [];
  let posle: string | null = null;
  do {
    const strana: StranaIstorije = await githubKlijent().graphql(UPIT_ISTORIJE, { vlasnik, naziv, posle });
    const istorija = strana.repository?.defaultBranchRef?.target.history;
    if (!istorija) {
      break; // prazan repozitorijum nema glavnu granu
    }
    komitovi.push(...istorija.nodes);
    posle = istorija.pageInfo.hasNextPage ? istorija.pageInfo.endCursor : null;
  } while (posle);
  return komitovi;
}

async function povuciPullZahteve(vlasnik: string, naziv: string) {
  return githubKlijent().paginate(githubKlijent().rest.pulls.list, {
    owner: vlasnik,
    repo: naziv,
    state: "all",
    per_page: 100,
  });
}

// GitHub u listi tiketa vraca i pull zahteve, pa ih izbacujemo.
async function povuciTikete(vlasnik: string, naziv: string) {
  const tiketi = await githubKlijent().paginate(githubKlijent().rest.issues.listForRepo, {
    owner: vlasnik,
    repo: naziv,
    state: "all",
    per_page: 100,
  });
  return tiketi.filter((tiket) => !tiket.pull_request);
}

const skrati = (tekst: string, duzina: number) => (tekst.length > duzina ? `${tekst.slice(0, duzina - 1)}…` : tekst);

// Povezuje GitHub korisnicka imena autora sa korisnicima platforme (GitHub imena ne razlikuju velika i mala slova).
async function mapaAutora(githubImena: string[]) {
  const korisnici = await prisma.korisnik.findMany({
    where: { githubKorisnickoIme: { in: [...new Set(githubImena)] } },
    select: { id: true, githubKorisnickoIme: true },
  });
  const mapa = new Map(korisnici.map((k) => [k.githubKorisnickoIme!.toLowerCase(), k.id]));
  return (githubIme: string | null | undefined) => (githubIme ? (mapa.get(githubIme.toLowerCase()) ?? null) : null);
}

// Povlaci komitove (glavne grane), pull zahteve i tikete sa GitHub-a i upisuje ih u bazu.
// Upis ide preko jedinstvenih kljuceva, pa ponovna sinhronizacija ne pravi duplikate.
export async function sinhronizuj(repozitorijum: Repozitorijum) {
  const { id: repozitorijumId, vlasnik, naziv } = repozitorijum;
  await prisma.repozitorijum.update({ where: { id: repozitorijumId }, data: { statusSinhronizacije: "U_TOKU" } });

  try {
    const prevelik = await porukaAkoJePrevelik(vlasnik, naziv);
    if (prevelik) {
      throw new GreskaApi("KONFLIKT", prevelik);
    }
    const [komitovi, pullZahtevi, tiketi] = await Promise.all([
      povuciKomitove(vlasnik, naziv),
      povuciPullZahteve(vlasnik, naziv),
      povuciTikete(vlasnik, naziv),
    ]);
    const autorId = await mapaAutora([
      ...komitovi.flatMap((k) => (k.author?.user ? [k.author.user.login] : [])),
      ...pullZahtevi.flatMap((p) => (p.user ? [p.user.login] : [])),
      ...tiketi.flatMap((t) => (t.user ? [t.user.login] : [])),
    ]);

    for (const komit of komitovi) {
      const autorGithubIme = komit.author?.user?.login ?? null;
      const podaci = {
        poruka: komit.message,
        autorGithubIme,
        autorId: autorId(autorGithubIme),
        dodateLinije: komit.additions,
        obrisaneLinije: komit.deletions,
        vremeKomita: new Date(komit.committedDate),
      };
      await prisma.komit.upsert({
        where: { repozitorijumId_hash: { repozitorijumId, hash: komit.oid } },
        create: { repozitorijumId, hash: komit.oid, ...podaci },
        update: podaci,
      });
    }
    // Komitovi koji vise nisu na glavnoj grani (npr. posle force push-a) se brisu.
    await prisma.komit.deleteMany({ where: { repozitorijumId, hash: { notIn: komitovi.map((k) => k.oid) } } });

    for (const pr of pullZahtevi) {
      const autorGithubIme = pr.user?.login ?? "nepoznat";
      const podaci = {
        naslov: skrati(pr.title, 255),
        stanje: pr.merged_at ? ("SPOJEN" as const) : pr.state === "open" ? ("OTVOREN" as const) : ("ZATVOREN" as const),
        autorGithubIme,
        autorId: autorId(pr.user?.login),
        datumOtvaranja: new Date(pr.created_at),
        datumSpajanja: pr.merged_at ? new Date(pr.merged_at) : null,
        datumZatvaranja: pr.closed_at ? new Date(pr.closed_at) : null,
      };
      await prisma.pullZahtev.upsert({
        where: { repozitorijumId_broj: { repozitorijumId, broj: pr.number } },
        create: { repozitorijumId, broj: pr.number, ...podaci },
        update: podaci,
      });
    }

    for (const tiket of tiketi) {
      const autorGithubIme = tiket.user?.login ?? "nepoznat";
      const podaci = {
        naslov: skrati(tiket.title, 255),
        stanje: tiket.state === "open" ? ("OTVOREN" as const) : ("ZATVOREN" as const),
        autorGithubIme,
        autorId: autorId(tiket.user?.login),
        datumOtvaranja: new Date(tiket.created_at),
        datumZatvaranja: tiket.closed_at ? new Date(tiket.closed_at) : null,
      };
      await prisma.tiket.upsert({
        where: { repozitorijumId_broj: { repozitorijumId, broj: tiket.number } },
        create: { repozitorijumId, broj: tiket.number, ...podaci },
        update: podaci,
      });
    }

    const azuriran = await prisma.repozitorijum.update({
      where: { id: repozitorijumId },
      data: { statusSinhronizacije: "USPESNA", poslednjaSinhronizacija: new Date(), greskaSinhronizacije: null },
    });
    return {
      repozitorijum: azuriran,
      povuceno: { komitovi: komitovi.length, pullZahtevi: pullZahtevi.length, tiketi: tiketi.length },
    };
  } catch (izuzetak) {
    const poruka = izuzetak instanceof Error ? izuzetak.message : String(izuzetak);
    await prisma.repozitorijum.update({
      where: { id: repozitorijumId },
      data: { statusSinhronizacije: "NEUSPESNA", greskaSinhronizacije: skrati(poruka, 2000) },
    });
    if (izuzetak instanceof GreskaApi) {
      throw izuzetak;
    }
    console.error(izuzetak);
    throw new GreskaApi("GRESKA_GITHUB", "Sinhronizacija sa GitHub-om nije uspela. Detalji su sacuvani na repozitorijumu.");
  }
}
