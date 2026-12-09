const { LocalPool } = require("../localDb.js");
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const pool = (process.env.USE_SQL === "true" && process.env.DATABASE_URL ? new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) : new LocalPool()) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: String(process.env.DB_PASSWORD || '1234'),
  database: process.env.DB_NAME || 'Envioeasy_db',
});

async function initializeDatabase() {
  try {
    await pool.query('SELECT 1');
    console.log('✅ PostgreSQL conectado correctamente a Envioeasy_db');
  } catch (err) {
    console.error('❌ ERROR DE BASE DE DATOS:', err.code, err.message);
    process.exit(1);
  }
}

module.exports = { pool, initializeDatabase };