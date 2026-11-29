import type { NextConfig } from "next";

const konfiguracija: NextConfig = {
  serverExternalPackages: ["@prisma/adapter-mariadb", "mariadb"],
};

export default konfiguracija;
