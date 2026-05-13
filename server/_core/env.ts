import "dotenv/config";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

// ---------------------------------------------------------------------------
// Helper to obtain a stable JWT secret. If JWT_SECRET is defined in the .env file
// we use it directly. Otherwise we generate a random secret the first time the
// server runs and persist it in a tiny file (secret.txt) inside the server core
// directory. This guarantees the same secret across server restarts, preventing
// token verification failures after a redeployment.
// ---------------------------------------------------------------------------
const SECRET_FILE = join(process.cwd(), "jwt_secret.txt");
function getPersistedSecret(): string {
  // 1️⃣ If an explicit env var is set, trust it (useful for production).
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.length > 0) {
    return envSecret;
  }

  // 2️⃣ Otherwise, try to read the persisted secret on disk.
  if (existsSync(SECRET_FILE)) {
    try {
      const stored = readFileSync(SECRET_FILE, { encoding: "utf8" }).trim();
      if (stored.length > 0) return stored;
    } catch (e) {
      console.warn("[Env] Unable to read persisted JWT secret:", e);
    }
  }

  // 3️⃣ If missing, generate a new random 32‑byte secret (base64) and save it.
  const newSecret = Buffer.from(
    Array.from({ length: 32 }, () => Math.floor(Math.random() * 256))
  ).toString("base64");
  try {
    writeFileSync(SECRET_FILE, newSecret, { encoding: "utf8" });
    console.info("[Env] Generated and persisted new JWT secret.");
  } catch (e) {
    console.error("[Env] Failed to persist JWT secret:", e);
  }
  return newSecret;
}

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "circletrust-app",
  // Use the stable secret obtained from the helper above.
  cookieSecret: getPersistedSecret(),
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:8081",
  apiUrl: process.env.API_URL ?? "http://localhost:3000",
  minio: {
    endpoint: process.env.MINIO_ENDPOINT || "localhost",
    port: parseInt(process.env.MINIO_PORT || "9000"),
    accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
    secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
    bucket: process.env.MINIO_BUCKET || "circletrust-uploads",
    useSSL: process.env.MINIO_USE_SSL === "true",
  },
};
