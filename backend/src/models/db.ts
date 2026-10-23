import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://lms_user:lms_password@localhost:5432/lms_db?schema=public",
});

pool.on("error", (err) => {
  console.error("[PostgreSQL Error]: Bất ngờ mất kết nối đến database", err);
});

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
};
