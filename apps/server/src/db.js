import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, "..");
const databasePath = path.resolve(serverRoot, process.env.DATABASE_URL || "./data/mini-crm.sqlite");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);
