import { getDb } from "../server/db";
import { users } from "../drizzle/schema";

async function main() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  const allUsers = await db.select().from(users);
  console.log("--- Existing Users in Database ---");
  allUsers.forEach((u) => {
    console.log(`ID: ${u.id} | Name: ${u.name} | Email: ${u.email} | Role: ${u.role} | Active: ${u.isActive} | OpenID: ${u.openId}`);
  });
  process.exit(0);
}

main().catch(console.error);
