import { defineConfig } from "drizzle-kit";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    [
      "DATABASE_URL is required to run drizzle commands.",
      "Create a .env file in the project root (for example: cp env-template.txt .env)",
      "and set DATABASE_URL=mysql://user:password@host:3306/cyberlab.",
    ].join(" ")
  );
}

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    url: connectionString,
  },
});
