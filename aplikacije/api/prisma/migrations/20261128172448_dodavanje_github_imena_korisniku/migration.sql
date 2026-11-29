-- AlterTable
ALTER TABLE `Korisnik` ADD COLUMN `githubKorisnickoIme` VARCHAR(39) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Korisnik_githubKorisnickoIme_key` ON `Korisnik`(`githubKorisnickoIme`);

