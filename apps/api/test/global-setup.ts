import { execSync } from "node:child_process";

import { config } from "dotenv";

export default function globalSetup() {
  config({ path: ".env.test", override: true, quiet: true });
  if (!process.env.DATABASE_URL?.endsWith("_test")) {
    throw new Error("Tests can only run on a database name ending in _test");
  }
  execSync("pnpm prisma migrate deploy", { stdio: "inherit" });
}
