import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

async function test() {
  const url = process.env.DATABASE_URL;
  console.log("Connecting to:", url);
  if (!url) throw new Error("DATABASE_URL not set");
  
  const db = drizzle(url);
  try {
    console.log("Running select().limit(1)...");
    const result = await db.select().from(users).where(eq(users.email, "tagnehilaire91@gmail.com")).limit(1);
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Query failed!");
    console.error(error);
  }
}

test();
