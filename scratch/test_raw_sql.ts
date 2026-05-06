import "dotenv/config";
import mysql from "mysql2/promise";

async function test() {
  const url = process.env.DATABASE_URL;
  console.log("Connecting to:", url);
  if (!url) throw new Error("DATABASE_URL not set");
  
  const conn = await mysql.createConnection(url);
  try {
    const query = "select `id`, `openId`, `name`, `email`, `passwordHash`, `city`, `loginMethod`, `role`, `createdAt`, `updatedAt`, `lastSignedIn` from `users` `users` where `users`.`email` = ? limit ?";
    const params = ["tagnehilaire91@gmail.com", 1];
    
    console.log("Running query with execute()...");
    const [rows] = await conn.execute(query, params);
    console.log("Result:", rows);
  } catch (error) {
    console.error("Query failed!");
    console.error(error);
  } finally {
    await conn.end();
  }
}

test();
