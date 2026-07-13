import { neon } from "@neondatabase/serverless";
import * as fs from "fs";
import * as path from "path";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL env variable is required");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

async function runMigrations() {
  console.log("Starting custom HTTP migration runner...");

  const migrations = [
    { name: "0001_add_razorpay_unique_indexes.sql", path: "drizzle/0001_add_razorpay_unique_indexes.sql" },
    { name: "0002_lush_captain_stacy.sql", path: "drizzle/0002_lush_captain_stacy.sql" }
  ];

  for (const migration of migrations) {
    console.log(`Running migration: ${migration.name}`);
    const filePath = path.resolve(migration.path);
    if (!fs.existsSync(filePath)) {
      console.warn(`Migration file not found: ${filePath}`);
      continue;
    }

    const content = fs.readFileSync(filePath, "utf-8");
    // Split by statement-breakpoint
    const statements = content.split("--> statement-breakpoint");

    for (let statement of statements) {
      statement = statement.trim();
      if (!statement) continue;

      try {
        console.log(`Executing statement:\n  ${statement.substring(0, 100)}...`);
        await sql.query(statement);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        // If it's relation already exists, we can ignore it
        if (msg.includes("already exists") || msg.includes("duplicate")) {
          console.warn(`  [Ignored warning] ${msg}`);
        } else {
          console.error(`  [Error] Failed statement:`, msg);
          throw err;
        }
      }
    }
  }

  console.log("All migrations executed successfully!");
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
