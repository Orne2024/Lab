import { getDb, updateUserPassword, findUserByEmail } from "../server/db";

async function main() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  const email = process.argv[2];
  const password = process.argv[3] || "Password123!";

  if (!email) {
    console.error("Veuillez spécifier l'email de l'utilisateur.");
    console.log("Exemple: npx tsx scratch/reset_password.ts tagnehilaire94@gmail.com MonNouveauMotDePasse123");
    process.exit(1);
  }

  const user = await findUserByEmail(email);
  if (!user) {
    console.error(`Utilisateur avec l'email ${email} non trouvé.`);
    process.exit(1);
  }

  await updateUserPassword(user.id, password);
  console.log(`Le mot de passe de l'utilisateur ${email} a été réinitialisé à: "${password}"`);
  process.exit(0);
}

main().catch(console.error);
