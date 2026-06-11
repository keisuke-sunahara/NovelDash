// Usage: npm run migrate（DATABASE_URLは .env.local または環境変数から）
import { Client, neonConfig } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// .env.local を読み込む（Next.jsと違い、素のnodeは自動で読まないため）
if (!process.env.DATABASE_URL) {
  try {
    const envPath = join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
    for (const line of readFileSync(envPath, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !line.trim().startsWith("#")) {
        process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // .env.local が無い場合は環境変数のみで動作
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set (.env.local に DATABASE_URL=... を設定してください)");
  process.exit(1);
}

// Node環境ではWebSocketコンストラクタの指定が必要（Node 22+はグローバルにあり）
neonConfig.webSocketConstructor = globalThis.WebSocket;

const schemaPath = join(dirname(fileURLToPath(import.meta.url)), "..", "db", "schema.sql");
// コメント「行」のみ除去してから文単位に分割（文頭にコメントが付いた文を捨てないように）
const statements = readFileSync(schemaPath, "utf8")
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

const client = new Client({ connectionString: url });
await client.connect();
try {
  for (const stmt of statements) {
    await client.query(stmt);
    console.log("OK:", stmt.split("\n")[0]);
  }
  console.log("Migration completed.");
} finally {
  await client.end();
}
