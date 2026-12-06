import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "../../database/prisma/migrations",
    seed: "tsx ../../database/prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});