# Platforma za pregled i ocenjivanje studentskih projekata

Veb aplikacija na kojoj nastavnik vodi predmete i timske zadatke, studenti prijavljuju GitHub repozitorijume svojih projekata, a sistem preko GitHub API-ja prikuplja komitove, pull zahteve i tikete i iz njih pokazuje **doprinos svakog člana tima**. Nastavnik zatim ocenjuje tim **po rubrici**, ostavlja komentare i objavljuje ocenu.

## Poenta projekta

Kod timskih projekata nastavnik obično dobije samo link ka repozitorijumu i ocenjuje gotov kod. Ova platforma odgovara na pitanja koja tada ostaju otvorena:

- **Ko je u timu šta radio?** Komitovi, izmenjene linije, pull zahtevi i tiketi se povlače sa GitHub-a i prikazuju po članu, za bilo koji period.
- **Gde su sve prijave?** Prijave repozitorijuma su na jednom mestu, sa statusom (na čekanju, odobrena, odbijena uz razlog) i oznakom da li su stigle posle roka.
- **Kako je ocena dobijena?** Ocenjuje se po rubrici koju studenti vide unapred, a posle objave vide i poene po svakom kriterijumu.

## Funkcionalnosti po ulozi

| Uloga | Šta može |
|---|---|
| **Student** | Pravi tim i bira saigrače među upisanim studentima, prijavljuje repozitorijum, pokreće sinhronizaciju sa GitHub-om, prati doprinos članova i odbrojavanje do roka, čita komentare i vidi objavljenu ocenu |
| **Nastavnik** | Pravi predmete i zadatke sa rubrikom, upisuje studente, pregleda i odobrava ili odbija prijave, analizira doprinos članova, ocenjuje timove (nacrt, pa objava) i piše komentare |
| **Administrator** | Menja uloge korisnika i deaktivira naloge; ima sva prava nastavnika na svim predmetima |

Javnom registracijom uvek nastaje student; ulogu nastavnika dodeljuje administrator.

Istaknute funkcionalnosti:

- **Grafikon doprinosa sa izborom perioda** — udeo u komitovima i komitovi po članu, uz tabelu sa linijama, pull zahtevima i tiketima.
- **Sinhronizacija sa GitHub-om i odbrojavanje do roka** — prikaz toka sinhronizacije (u toku, uspeh, greška) i odbrojavanje koje menja boju kada je rok blizu ili prošao.
- **Kreiranje tima i izbor saigrača** — pretraga slobodnih studenata dok se kuca, uz ograničenje veličine tima.

## Tehnologije

| Tehnologija | Uloga |
|---|---|
| **Next.js 16** + **React 19** | Veb aplikacija (stranice) i API (route handleri) |
| **TypeScript** | Ceo kod |
| **Tailwind CSS 4** | Stilizovanje, svetla i tamna tema |
| **Recharts** | Grafikoni doprinosa |
| **MySQL 8.4** u **Dockeru** | Baza podataka |
| **Prisma 7** | ORM: šema, migracije, tipizirani upiti |
| **Zod** | Validacija ulaznih podataka na API-ju |
| **bcryptjs** | Heširanje lozinki |
| **Octokit** | GitHub REST i GraphQL API |
| **OpenAPI** + **Swagger UI** | Dokumentacija API-ja koja se može isprobati |
| **pnpm workspaces** | Monorepo sa dve aplikacije |

## Arhitektura

```
┌─────────────────────────┐   HTTP + JSON, Authorization: Bearer   ┌──────────────────────────┐
│  Veb aplikacija         │ ─────────────────────────────────────► │  API                     │
│  aplikacije/veb         │                                        │  aplikacije/api          │
│  Next.js, port 4000     │ ◄───────────────────────────────────── │  Next.js, port 4001      │
│  (stranice u browseru)  │     { uspeh, podaci, greska }          │  pravila, prava, Zod     │
└─────────────────────────┘                                        └─────┬──────────────┬─────┘
                                                                Prisma   │              │  Octokit
                                                                         ▼              ▼
                                                          ┌──────────────────┐  ┌──────────────┐
                                                          │ MySQL (Docker)   │  │  GitHub API  │
                                                          │ port 3306        │  │              │
                                                          └──────────────────┘  └──────────────┘
```

- **Veb aplikacija** je samo korisnički interfejs: ne pristupa bazi, sve podatke traži od API-ja i šalje token prijavljenog korisnika u svakom zahtevu.
- **API** je jedino mesto sa poslovnim pravilima i pristupom bazi. Svaki zahtev prolazi isti put: CORS (`proxy.ts`) → provera sesije i uloge → validacija ulaza → provera prava nad konkretnim podacima (npr. „nastavnik ovog predmeta", „član ovog tima") → baza → odgovor u jedinstvenom JSON formatu `{ uspeh, podaci, greska }`.
- **Prijava** koristi sesije u bazi: token traje 24 sata, u bazi se čuva samo njegov heš, a odjava i deaktivacija naloga odmah poništavaju sesije.
- **GitHub integracija**: pri prijavi se proverava da repozitorijum postoji, da je javan i da nije prevelik; sinhronizacija (tek posle odobrenja nastavnika) povlači komitove glavne grane preko GraphQL-a i pull zahteve i tikete preko REST-a. Komit se računa studentu ako se njegovo GitHub ime poklapa sa onim u profilu.
- **Baza** ima 16 tabela (13 modela i 3 vezne tabele) i 8 migracija. Važna pravila garantuje sama baza, npr. da student može biti u najviše jednom timu po zadatku.

Dokumentacija API-ja (sve rute, parametri, odgovori i greške) je na `http://localhost:4001/api/dokumentacija` kada API radi.

## Struktura foldera

```
github-grading/
├── docker-compose.yml          # MySQL u kontejneru
├── baza/inicijalizacija.sql    # prava korisnika baze (za Prisma migracije)
├── pnpm-workspace.yaml         # aplikacije u monorepu
└── aplikacije/
    ├── api/                    # REST API
    │   ├── prisma/             # schema.prisma, migrations/, pocetniPodaci.ts
    │   └── src/
    │       ├── app/api/        # rute: svaki folder je deo putanje, route.ts obrađuje zahtev
    │       ├── autentifikacija/, prava/, validacija/, github/
    │       ├── odgovori.ts     # format odgovora i obrada grešaka
    │       ├── proxy.ts        # CORS
    │       └── openapi/        # OpenAPI specifikacija
    └── veb/                    # veb aplikacija
        └── src/
            ├── app/(javno)/        # početna, prijava, registracija
            ├── app/(aplikacija)/   # stranice za prijavljene korisnike
            ├── api/klijent.ts      # komunikacija sa API-jem
            ├── hookovi/, kontekst/, komponente/
            └── tipovi/, pomocno/
```

## Pokretanje

### Potrebno

- **Node.js 24**
- **pnpm 11** (`npm install -g pnpm` ili `corepack enable`)
- **Docker Desktop** (pokrenut)

### Koraci

```bash
# 1. Paketi za obe aplikacije
pnpm install

# 2. Podešavanja
cp aplikacije/api/.env.primer aplikacije/api/.env
cp aplikacije/veb/.env.primer aplikacije/veb/.env
#    u aplikacije/api/.env upisati GITHUB_TOKEN (vidi ispod)

# 3. Baza
pnpm baza:pokreni

# 4. Struktura baze i početni podaci
cd aplikacije/api
pnpm migracije:primeni
pnpm prisma:generisi
pnpm baza:pocetni-podaci

# 5. API (u ovom terminalu)
pnpm razvoj

# 6. Veb aplikacija (u drugom terminalu)
cd aplikacije/veb
pnpm razvoj
```

Aplikacija je na **http://localhost:4000**. Da API i baza rade, proverava se na `http://localhost:4001/api/zdravlje`.

**GitHub token** je potreban za prijavu repozitorijuma i sinhronizaciju. Na GitHub-u (*Settings → Developer settings → Personal access tokens*) napraviti token bez dodatnih dozvola (dovoljan je pristup javnim repozitorijumima za čitanje) i upisati ga u `aplikacije/api/.env` kao `GITHUB_TOKEN`. Fajl `.env` nije u Git-u.

Početni podaci prave administratora, dva nastavnika, četiri studenta, predmet sa zadatkom i rubrikom i dva tima; nalozi i lozinka su u `aplikacije/api/prisma/pocetniPodaci.ts`.

### Skripte

| Gde | Skripta | Šta radi |
|---|---|---|
| koren | `pnpm baza:pokreni` / `pnpm baza:zaustavi` | Pokreće / gasi MySQL kontejner |
| `aplikacije/api` | `pnpm razvoj` | Razvojni server API-ja (port 4001) |
| `aplikacije/api` | `pnpm izgradnja` / `pnpm pokretanje` | Produkcijski build i pokretanje |
| `aplikacije/api` | `pnpm migracije:primeni` | Primenjuje migracije |
| `aplikacije/api` | `pnpm migracije:status` | Koje migracije su primenjene |
| `aplikacije/api` | `pnpm migracije:nova <ime>` | Pravi migraciju iz izmena šeme |
| `aplikacije/api` | `pnpm prisma:generisi` | Generiše Prisma klijent (posle svake izmene šeme) |
| `aplikacije/api` | `pnpm prisma:provera` / `pnpm prisma:formatiraj` | Provera i formatiranje šeme |
| `aplikacije/api` | `pnpm baza:pocetni-podaci` | Ubacuje početne podatke (može se pokretati više puta) |
| `aplikacije/veb` | `pnpm razvoj` | Razvojni server veb aplikacije (port 4000) |
| `aplikacije/veb` | `pnpm izgradnja` / `pnpm pokretanje` | Produkcijski build i pokretanje |
