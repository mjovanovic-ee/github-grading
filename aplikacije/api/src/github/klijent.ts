import { Octokit } from "@octokit/rest";
import { GreskaApi } from "@/odgovori";

const VREMENSKI_LIMIT_MS = 30_000;

let klijent: Octokit | undefined;

export function githubKlijent() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GreskaApi("GRESKA_GITHUB", "GitHub token nije podesen (GITHUB_TOKEN u .env).");
  }
  klijent ??= new Octokit({
    auth: token,
    userAgent: "github-ocenjivanje",
    // Svaki zahtev ka GitHub-u se prekida ako ne stigne odgovor na vreme.
    request: {
      fetch: (adresa: string, opcije: RequestInit) =>
        fetch(adresa, { ...opcije, signal: AbortSignal.timeout(VREMENSKI_LIMIT_MS) }),
    },
  });
  return klijent;
}

// HTTP status iz greske Octokit-a (npr. 404 za nepostojeci repozitorijum), ako postoji.
export function statusGithubGreske(izuzetak: unknown) {
  const status = (izuzetak as { status?: unknown })?.status;
  return typeof status === "number" ? status : undefined;
}
