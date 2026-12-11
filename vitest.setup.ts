import fs from "node:fs";
import path from "node:path";

const envPath = path.join(process.cwd(), ".env");

if (fs.existsSync(envPath)) {
  const entries = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="));

  for (const entry of entries) {
    const [key, ...rest] = entry.split("=");
    process.env[key] ??= rest.join("=").replace(/^"|"$/g, "");
  }
}

process.env.AUTH_SECRET ??= "test-only-ecompany-crm-secret-change-me";
