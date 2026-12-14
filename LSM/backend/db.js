
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  connectionTimeoutMillis: 20000,
  idleTimeoutMillis: 30000,
  max: 10,
});

// Check database connection
pool.on("connect", () => {
  console.log("Connected to Supabase database.");
});

// Handle unexpected database errors
pool.on("error", (error) => {
  console.error("Unexpected database error:", error.message);
});

module.exports = pool;
