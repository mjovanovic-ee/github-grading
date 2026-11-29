-- CreateTable
CREATE TABLE `Repozitorijum` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `timId` INTEGER NOT NULL,
    `vlasnik` VARCHAR(39) NOT NULL,
    `naziv` VARCHAR(100) NOT NULL,
    `adresa` VARCHAR(255) NOT NULL,
    `githubId` BIGINT NULL,
    `statusPrijave` ENUM('NA_CEKANJU', 'ODOBRENA', 'ODBIJENA') NOT NULL DEFAULT 'NA_CEKANJU',
    `razlogOdbijanja` TEXT NULL,
    `datumPrijave` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `kasni` BOOLEAN NOT NULL DEFAULT false,
    `pregledaoId` INTEGER NULL,
    `datumPregleda` DATETIME(3) NULL,
    `statusSinhronizacije` ENUM('NIJE_POKRENUTA', 'U_TOKU', 'USPESNA', 'NEUSPESNA') NOT NULL DEFAULT 'NIJE_POKRENUTA',
    `poslednjaSinhronizacija` DATETIME(3) NULL,
    `greskaSinhronizacije` TEXT NULL,

    UNIQUE INDEX `Repozitorijum_timId_key`(`timId`),
    UNIQUE INDEX `Repozitorijum_githubId_key`(`githubId`),
    INDEX `Repozitorijum_pregledaoId_idx`(`pregledaoId`),
    UNIQUE INDEX `Repozitorijum_vlasnik_naziv_key`(`vlasnik`, `naziv`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Komit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `repozitorijumId` INTEGER NOT NULL,
    `hash` CHAR(40) NOT NULL,
    `poruka` VARCHAR(255) NOT NULL,
    `autorGithubIme` VARCHAR(39) NULL,
    `autorId` INTEGER NULL,
    `dodateLinije` INTEGER NOT NULL DEFAULT 0,
    `obrisaneLinije` INTEGER NOT NULL DEFAULT 0,
    `vremeKomita` DATETIME(3) NOT NULL,

    INDEX `Komit_autorId_idx`(`autorId`),
    UNIQUE INDEX `Komit_repozitorijumId_hash_key`(`repozitorijumId`, `hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PullZahtev` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `repozitorijumId` INTEGER NOT NULL,
    `broj` INTEGER NOT NULL,
    `naslov` VARCHAR(255) NOT NULL,
    `stanje` ENUM('OTVOREN', 'ZATVOREN', 'SPOJEN') NOT NULL,
    `autorGithubIme` VARCHAR(39) NOT NULL,
    `autorId` INTEGER NULL,
    `datumOtvaranja` DATETIME(3) NOT NULL,
    `datumSpajanja` DATETIME(3) NULL,
    `datumZatvaranja` DATETIME(3) NULL,

    INDEX `PullZahtev_autorId_idx`(`autorId`),
    UNIQUE INDEX `PullZahtev_repozitorijumId_broj_key`(`repozitorijumId`, `broj`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Tiket` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `repozitorijumId` INTEGER NOT NULL,
    `broj` INTEGER NOT NULL,
    `naslov` VARCHAR(255) NOT NULL,
    `stanje` ENUM('OTVOREN', 'ZATVOREN') NOT NULL,
    `autorGithubIme` VARCHAR(39) NOT NULL,
    `autorId` INTEGER NULL,
    `datumOtvaranja` DATETIME(3) NOT NULL,
    `datumZatvaranja` DATETIME(3) NULL,

    INDEX `Tiket_autorId_idx`(`autorId`),
    UNIQUE INDEX `Tiket_repozitorijumId_broj_key`(`repozitorijumId`, `broj`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Repozitorijum` ADD CONSTRAINT `Repozitorijum_timId_fkey` FOREIGN KEY (`timId`) REFERENCES `Tim`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Repozitorijum` ADD CONSTRAINT `Repozitorijum_pregledaoId_fkey` FOREIGN KEY (`pregledaoId`) REFERENCES `Korisnik`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Komit` ADD CONSTRAINT `Komit_repozitorijumId_fkey` FOREIGN KEY (`repozitorijumId`) REFERENCES `Repozitorijum`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Komit` ADD CONSTRAINT `Komit_autorId_fkey` FOREIGN KEY (`autorId`) REFERENCES `Korisnik`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PullZahtev` ADD CONSTRAINT `PullZahtev_repozitorijumId_fkey` FOREIGN KEY (`repozitorijumId`) REFERENCES `Repozitorijum`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PullZahtev` ADD CONSTRAINT `PullZahtev_autorId_fkey` FOREIGN KEY (`autorId`) REFERENCES `Korisnik`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tiket` ADD CONSTRAINT `Tiket_repozitorijumId_fkey` FOREIGN KEY (`repozitorijumId`) REFERENCES `Repozitorijum`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tiket` ADD CONSTRAINT `Tiket_autorId_fkey` FOREIGN KEY (`autorId`) REFERENCES `Korisnik`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
