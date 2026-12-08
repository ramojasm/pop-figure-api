import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { dash } from "@better-auth/infra";

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const auth = betterAuth({
  database: new Pool({ connectionString: requiredEnv("DATABASE_URL") }),
  baseURL: requiredEnv("BETTER_AUTH_URL"),
  secret: requiredEnv("BETTER_AUTH_SECRET"),
  emailAndPassword: { enabled: true },
  plugins: [dash({ apiKey: requiredEnv("BETTER_AUTH_API_KEY") })]
});
