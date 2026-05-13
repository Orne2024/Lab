
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";

async function test() {
  const db = drizzle("mysql://root:root@localhost:3306/circletrust");
  const query = db.select().from(users).where(eq(users.email, "test@example.com")).limit(1).toSQL();
  console.log(query);
}

test();
