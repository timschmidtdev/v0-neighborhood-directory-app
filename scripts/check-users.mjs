import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const users = await sql(
  `select id, email from "user" where email like $1 or email like $2`,
  ["verify-search-filter%", "qa-bot%"]
);
console.log("users", users);

if (users.length) {
  const ids = users.map((u) => u.id);
  const accounts = await sql(
    `select "userId", "providerId" from account where "userId" = any($1)`,
    [ids]
  );
  console.log("accounts", accounts);
}
