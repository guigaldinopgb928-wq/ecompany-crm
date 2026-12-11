import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const root = process.cwd();
const envPath = path.join(root, ".env");
const reset = process.argv.includes("--reset");

function readEnvFile() {
  if (!fs.existsSync(envPath)) return {};
  return Object.fromEntries(
    fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const [key, ...rest] = line.split("=");
        return [key, rest.join("=").replace(/^"|"$/g, "")];
      })
  );
}

function sqlitePathFromDatabaseUrl(databaseUrl) {
  if (!databaseUrl?.startsWith("file:")) {
    throw new Error("DATABASE_URL must be a SQLite file URL for the local migration helper.");
  }

  const value = databaseUrl.replace("file:", "");
  return path.isAbsolute(value) ? value : path.join(root, "prisma", value);
}

const env = { ...readEnvFile(), ...process.env };
const databasePath = sqlitePathFromDatabaseUrl(env.DATABASE_URL ?? "file:./dev.db");
const migrationsDir = path.join(root, "prisma", "migrations");

if (reset && fs.existsSync(databasePath)) {
  fs.rmSync(databasePath, { force: true });
}

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec("PRAGMA foreign_keys = ON;");
db.exec(
  'CREATE TABLE IF NOT EXISTS "_ecompany_migrations" ("name" TEXT NOT NULL PRIMARY KEY, "appliedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP);'
);

const applied = new Set(
  db
    .prepare('SELECT "name" FROM "_ecompany_migrations"')
    .all()
    .map((row) => row.name)
);

const migrations = fs
  .readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const migration of migrations) {
  if (applied.has(migration)) continue;

  const sqlPath = path.join(migrationsDir, migration, "migration.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  db.exec("BEGIN;");
  try {
    db.exec(sql);
    db.prepare('INSERT INTO "_ecompany_migrations" ("name") VALUES (?)').run(migration);
    db.exec("COMMIT;");
    console.log(`Applied ${migration}`);
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

db.close();
