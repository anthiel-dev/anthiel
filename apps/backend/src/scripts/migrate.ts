/**
 * Applies the migrations without drizzle-kit, which production doesn't install.
 * It keeps the same record as `drizzle-kit migrate` (`drizzle.__drizzle_migrations`).
 *
 *   bun migrate.js <migrations folder>
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

const migrationsFolder = process.argv[2];
const url = process.env.DATABASE_URL;
if (!migrationsFolder) throw new Error("usage: migrate.js <migrations folder>");
if (!url) throw new Error("DATABASE_URL is not set");

await migrate(drizzle({ client: neon(url) }), { migrationsFolder });
console.log("Migrations are up to date");
