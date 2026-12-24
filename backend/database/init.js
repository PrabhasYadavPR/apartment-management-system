const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  console.log('================================================================');
  console.log(' APARTMENT MANAGEMENT SYSTEM - DATABASE INITIALIZER');
  console.log('================================================================');

  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT, 10) || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'apartment_management';

  console.log(`Connecting to MySQL server at ${host}:${port} as user '${user}'...`);

  let connection;
  try {
    // 1. Connect without selecting database to ensure DB can be created
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });

    console.log('Connected to MySQL server.');

    // 2. Create Database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`Database '${database}' verified/created.`);

    // 3. Switch to database
    await connection.changeUser({ database });

    // 4. Read and execute Schema
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      console.log('Reading database schema from database/schema.sql...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await connection.query(schemaSql);
      console.log('Schema tables created successfully.');
    } else {
      console.error(`Error: Schema file not found at ${schemaPath}`);
    }

    // 5. Read and execute Seed Data
    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed.sql');
    if (fs.existsSync(seedPath)) {
      console.log('Reading sample seed data from database/seed.sql...');
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await connection.query(seedSql);
      console.log('Seed data inserted successfully.');
    }

    // 6. Ensure standard seed password hash matches 'Password@123'
    const defaultPasswordHash = await bcrypt.hash('Password@123', 10);
    await connection.query('UPDATE users SET password_hash = ?', [defaultPasswordHash]);
    console.log("Seed users updated with password: 'Password@123'");

    console.log('\nDatabase setup complete!');
    console.log('================================================================');
    console.log('Default credentials for all seeded accounts:');
    console.log('Password for all: Password@123');
    console.log('Admin:  admin@greenwood.com');
    console.log('Owner:  rajesh.owner@greenwood.com (Self-Occupied, Apt A-101)');
    console.log('Owner:  priya.owner@greenwood.com  (Rental Mode, Apt A-102)');
    console.log('Tenant: rahul.tenant@greenwood.com (Apt A-102)');
    console.log('================================================================\n');

  } catch (error) {
    console.error('\nDatabase initialization failed:');
    console.error(error.message);
    console.error('\nPlease verify that your MySQL server is running and credentials in .env are correct.\n');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
