-- Preimenovanje kolone (cuva postojece podatke, umesto brisanja i ponovnog dodavanja kolone).
ALTER TABLE `Korisnik` RENAME COLUMN `imejl` TO `email`;

-- Preimenovanje jedinstvenog indeksa da odgovara nazivu koji Prisma ocekuje.
ALTER TABLE `Korisnik` RENAME INDEX `Korisnik_imejl_key` TO `Korisnik_email_key`;
