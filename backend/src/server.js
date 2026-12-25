import "dotenv/config";
import { createApp } from "./app.js";
import { createPool, initializeDatabase } from "./database.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const jwtSecret = process.env.JWT_SECRET;
const pool = createPool();

try {
  await initializeDatabase(pool);
  createApp({ pool, jwtSecret }).listen(port, () => {
    console.log(`Downshift API listening on port ${port}`);
  });
} catch (error) {
  await pool.end();
  throw error;
}
