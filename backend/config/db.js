const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'apartment_management',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  dateStrings: true,
  decimalNumbers: true
});

// Helper for single query execution
const query = async (sql, params = []) => {
  try {
    const [rows, fields] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error(`[DB Error] Query failed:`, error.message);
    throw error;
  }
};

// Helper for executing queries inside a managed transaction
const withTransaction = async (callback) => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  try {
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    console.error('[DB Transaction Error] Rollback performed:', error.message);
    throw error;
  } finally {
    connection.release();
  }
};

// Test connection on startup
const testConnection = async () => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS test');
    console.log('[MySQL] Database connection pool initialized successfully.');
    return true;
  } catch (error) {
    console.warn('[MySQL Warning] Database connection failed:', error.message);
    console.warn('[MySQL Warning] Ensure MySQL is running on localhost:3306 and schema is imported.');
    return false;
  }
};

module.exports = {
  pool,
  query,
  withTransaction,
  testConnection
};
