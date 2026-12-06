import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const canonicalSchema = resolve(scriptDirectory, "../../../database/prisma/schema.prisma");
const backendSchema = resolve(scriptDirectory, "../prisma/schema.prisma");

copyFileSync(canonicalSchema, backendSchema);
