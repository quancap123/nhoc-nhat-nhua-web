import fs from "fs";
import path from "path";

const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (!isPostgres) {
  console.log("[prepare-db] DATABASE_URL is not Postgres; keeping sqlite provider.");
  process.exit(0);
}

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const original = fs.readFileSync(schemaPath, "utf8");
const updated = original.replace(
  /provider\s*=\s*"sqlite"/,
  'provider = "postgresql"'
);

if (updated === original) {
  console.log("[prepare-db] Schema already configured for postgresql.");
} else {
  fs.writeFileSync(schemaPath, updated, "utf8");
  console.log("[prepare-db] Switched Prisma datasource provider to postgresql.");
}
