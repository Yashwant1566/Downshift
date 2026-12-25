import pg from "pg";

const { Pool } = pg;

/** @returns {import("pg").Pool} */
export function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before starting the API");
  }

  return new Pool({
    connectionString,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    max: 10,
  });
}

/** @param {import("pg").Pool} pool */
export async function initializeDatabase(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS downshift_users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}
