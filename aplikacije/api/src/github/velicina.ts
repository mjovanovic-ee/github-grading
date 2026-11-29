import { githubKlijent } from "./klijent";

// Najveci repozitorijum koji platforma sinhronizuje (studentski projekti su daleko ispod ovih granica).
export const LIMITI = { komitovi: 2000, pullZahtevi: 1000, tiketi: 1000 };

type OdgovorVelicine = {
  repository: {
    defaultBranchRef: { target: { history?: { totalCount: number } } } | null;
    pullRequests: { totalCount: number };
    issues: { totalCount: number };
  };
};

const UPIT_VELICINE = `
  query ($vlasnik: String!, $naziv: String!) {
    repository(owner: $vlasnik, name: $naziv) {
      defaultBranchRef { target { ... on Commit { history { totalCount } } } }
      pullRequests { totalCount }
      issues { totalCount }
    }
  }`;

// Jednim zahtevom proverava velicinu repozitorijuma; vraca poruku ako je repozitorijum prevelik, inace null.
export async function porukaAkoJePrevelik(vlasnik: string, naziv: string) {
  const { repository: r }: OdgovorVelicine = await githubKlijent().graphql(UPIT_VELICINE, { vlasnik, naziv });
  const velicina = {
    komitovi: r.defaultBranchRef?.target.history?.totalCount ?? 0,
    pullZahtevi: r.pullRequests.totalCount,
    tiketi: r.issues.totalCount,
  };
  const nazivi = { komitovi: "komitova", pullZahtevi: "pull zahteva", tiketi: "tiketa" };
  const prekoracenja = (Object.keys(LIMITI) as (keyof typeof LIMITI)[])
    .filter((k) => velicina[k] > LIMITI[k])
    .map((k) => `${velicina[k]} ${nazivi[k]} (najvise ${LIMITI[k]})`);
  return prekoracenja.length > 0 ? `Repozitorijum je prevelik za sinhronizaciju: ${prekoracenja.join(", ")}.` : null;
}
