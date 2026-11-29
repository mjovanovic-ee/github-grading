-- CreateTable
CREATE TABLE `Ocena` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `timId` INTEGER NOT NULL,
    `ocenioId` INTEGER NOT NULL,
    `status` ENUM('NACRT', 'OBJAVLJENA') NOT NULL DEFAULT 'NACRT',
    `ukupnoPoena` INTEGER NOT NULL DEFAULT 0,
    `datumObjave` DATETIME(3) NULL,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `datumIzmene` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Ocena_timId_key`(`timId`),
    INDEX `Ocena_ocenioId_idx`(`ocenioId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StavkaOcene` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ocenaId` INTEGER NOT NULL,
    `kriterijumId` INTEGER NOT NULL,
    `poeni` INTEGER NOT NULL,

    INDEX `StavkaOcene_kriterijumId_idx`(`kriterijumId`),
    UNIQUE INDEX `StavkaOcene_ocenaId_kriterijumId_key`(`ocenaId`, `kriterijumId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Komentar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `timId` INTEGER NOT NULL,
    `autorId` INTEGER NOT NULL,
    `sadrzaj` TEXT NOT NULL,
    `datumKreiranja` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `datumIzmene` DATETIME(3) NOT NULL,

    INDEX `Komentar_timId_idx`(`timId`),
    INDEX `Komentar_autorId_idx`(`autorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Ocena` ADD CONSTRAINT `Ocena_timId_fkey` FOREIGN KEY (`timId`) REFERENCES `Tim`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ocena` ADD CONSTRAINT `Ocena_ocenioId_fkey` FOREIGN KEY (`ocenioId`) REFERENCES `Korisnik`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StavkaOcene` ADD CONSTRAINT `StavkaOcene_ocenaId_fkey` FOREIGN KEY (`ocenaId`) REFERENCES `Ocena`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StavkaOcene` ADD CONSTRAINT `StavkaOcene_kriterijumId_fkey` FOREIGN KEY (`kriterijumId`) REFERENCES `KriterijumRubrike`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Komentar` ADD CONSTRAINT `Komentar_timId_fkey` FOREIGN KEY (`timId`) REFERENCES `Tim`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Komentar` ADD CONSTRAINT `Komentar_autorId_fkey` FOREIGN KEY (`autorId`) REFERENCES `Korisnik`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
