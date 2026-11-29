-- CreateTable
CREATE TABLE `Korisnik` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `imejl` VARCHAR(191) NOT NULL,
    `lozinkaHash` VARCHAR(255) NOT NULL,
    `ime` VARCHAR(100) NOT NULL,
    `prezime` VARCHAR(100) NOT NULL,
    `uloga` ENUM('ADMIN', 'NASTAVNIK', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `datumIzmene` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Korisnik_imejl_key`(`imejl`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Sesija` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tokenHash` VARCHAR(64) NOT NULL,
    `korisnikId` INTEGER NOT NULL,
    `istice` DATETIME(3) NOT NULL,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Sesija_tokenHash_key`(`tokenHash`),
    INDEX `Sesija_korisnikId_idx`(`korisnikId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Predmet` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sifra` VARCHAR(20) NOT NULL,
    `naziv` VARCHAR(150) NOT NULL,
    `opis` TEXT NULL,
    `skolskaGodina` VARCHAR(9) NOT NULL,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `datumIzmene` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Predmet_sifra_key`(`sifra`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PredmetNastavnik` (
    `predmetId` INTEGER NOT NULL,
    `nastavnikId` INTEGER NOT NULL,

    INDEX `PredmetNastavnik_nastavnikId_idx`(`nastavnikId`),
    PRIMARY KEY (`predmetId`, `nastavnikId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UpisNaPredmet` (
    `predmetId` INTEGER NOT NULL,
    `studentId` INTEGER NOT NULL,
    `upisaoId` INTEGER NOT NULL,
    `datumUpisa` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `UpisNaPredmet_studentId_idx`(`studentId`),
    INDEX `UpisNaPredmet_upisaoId_idx`(`upisaoId`),
    PRIMARY KEY (`predmetId`, `studentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Zadatak` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `predmetId` INTEGER NOT NULL,
    `naslov` VARCHAR(200) NOT NULL,
    `opis` TEXT NOT NULL,
    `rok` DATETIME(3) NOT NULL,
    `maksVelicinaTima` INTEGER NOT NULL DEFAULT 4,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `datumIzmene` DATETIME(3) NOT NULL,

    INDEX `Zadatak_predmetId_idx`(`predmetId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KriterijumRubrike` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `zadatakId` INTEGER NOT NULL,
    `naziv` VARCHAR(150) NOT NULL,
    `opis` TEXT NULL,
    `maksPoena` INTEGER NOT NULL,
    `redosled` INTEGER NOT NULL DEFAULT 0,

    INDEX `KriterijumRubrike_zadatakId_idx`(`zadatakId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Tim` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `zadatakId` INTEGER NOT NULL,
    `naziv` VARCHAR(100) NOT NULL,
    `kreiraoId` INTEGER NOT NULL,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Tim_kreiraoId_idx`(`kreiraoId`),
    UNIQUE INDEX `Tim_zadatakId_naziv_key`(`zadatakId`, `naziv`),
    UNIQUE INDEX `Tim_id_zadatakId_key`(`id`, `zadatakId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ClanTima` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `timId` INTEGER NOT NULL,
    `korisnikId` INTEGER NOT NULL,
    `zadatakId` INTEGER NOT NULL,
    `datumPridruzivanja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ClanTima_korisnikId_idx`(`korisnikId`),
    UNIQUE INDEX `ClanTima_timId_korisnikId_key`(`timId`, `korisnikId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Sesija` ADD CONSTRAINT `Sesija_korisnikId_fkey` FOREIGN KEY (`korisnikId`) REFERENCES `Korisnik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PredmetNastavnik` ADD CONSTRAINT `PredmetNastavnik_predmetId_fkey` FOREIGN KEY (`predmetId`) REFERENCES `Predmet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PredmetNastavnik` ADD CONSTRAINT `PredmetNastavnik_nastavnikId_fkey` FOREIGN KEY (`nastavnikId`) REFERENCES `Korisnik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UpisNaPredmet` ADD CONSTRAINT `UpisNaPredmet_predmetId_fkey` FOREIGN KEY (`predmetId`) REFERENCES `Predmet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UpisNaPredmet` ADD CONSTRAINT `UpisNaPredmet_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Korisnik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UpisNaPredmet` ADD CONSTRAINT `UpisNaPredmet_upisaoId_fkey` FOREIGN KEY (`upisaoId`) REFERENCES `Korisnik`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Zadatak` ADD CONSTRAINT `Zadatak_predmetId_fkey` FOREIGN KEY (`predmetId`) REFERENCES `Predmet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KriterijumRubrike` ADD CONSTRAINT `KriterijumRubrike_zadatakId_fkey` FOREIGN KEY (`zadatakId`) REFERENCES `Zadatak`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tim` ADD CONSTRAINT `Tim_zadatakId_fkey` FOREIGN KEY (`zadatakId`) REFERENCES `Zadatak`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tim` ADD CONSTRAINT `Tim_kreiraoId_fkey` FOREIGN KEY (`kreiraoId`) REFERENCES `Korisnik`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClanTima` ADD CONSTRAINT `ClanTima_timId_zadatakId_fkey` FOREIGN KEY (`timId`, `zadatakId`) REFERENCES `Tim`(`id`, `zadatakId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClanTima` ADD CONSTRAINT `ClanTima_korisnikId_fkey` FOREIGN KEY (`korisnikId`) REFERENCES `Korisnik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ClanTima` ADD CONSTRAINT `ClanTima_zadatakId_fkey` FOREIGN KEY (`zadatakId`) REFERENCES `Zadatak`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
