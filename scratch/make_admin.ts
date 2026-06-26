import { getDb } from "../server/db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

async function main() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  const email = process.argv[2];
  if (!email) {
    console.error("Veuillez spécifier l'email de l'utilisateur à rendre admin.");
    console.log("Exemple: npx tsx scratch/make_admin.ts tagnehilaire94@gmail.com");
    process.exit(1);
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    console.error(`Utilisateur avec l'email ${email} non trouvé.`);
    process.exit(1);
  }

  await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));
  console.log(`L'utilisateur ${user.name} (${email}) est maintenant ADMINISTRATEUR.`);
  process.exit(0);
}

main().catch(console.error);
