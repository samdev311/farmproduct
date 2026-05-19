const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let pool;

async function initializeDatabase() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  };

  try {
    console.log('Attempting DB connection with config:', { host: config.host, user: config.user, database: process.env.DB_NAME });
    // 1. Connect without database to ensure it exists
    const connection = await mysql.createConnection(config);
    const dbName = process.env.DB_NAME || 'form_product_db';
    console.log(`Checking if database "${dbName}" exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.end();

    // 2. Create the connection pool with the database specified
    pool = mysql.createPool({
      ...config,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Check if tables exist, if not, execute schema.sql
    const [tables] = await pool.query('SHOW TABLES');
    if (tables.length === 0) {
      console.log('Database is empty. Initializing tables and seeding initial data from schema.sql...');
      const schemaPath = path.join(__dirname, '..', 'schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        
        // Split SQL statements by semi-colon, ignoring comments and empty lines
        const statements = sql
          .replace(/\r?\n/g, '\n') // Normalize newlines
          .split(/;\s*$/m) // Split by semicolon at the end of a line
          .map(stmt => stmt.trim())
          .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        const conn = await pool.getConnection();
        try {
          await conn.beginTransaction();
          for (let statement of statements) {
            // Further clean comments inside statements if any
            statement = statement.replace(/^\s*--.*$/gm, '').trim();
            if (statement.length > 0) {
              await conn.query(statement);
            }
          }
          await conn.commit();
          console.log('Database initialized and seeded successfully.');
        } catch (err) {
          await conn.rollback();
          console.error('Error running database initialization transaction:', err);
        } finally {
          conn.release();
        }
      } else {
        console.warn('schema.sql not found! Please import schema manually.');
      }
    } else {
      console.log('Database tables already exist. Skipping initialization.');
    }

    return pool;
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    console.warn('\n======================================================');
    console.warn('WARNING: Could not connect to local MySQL server.');
    console.warn('Please ensure:');
    console.warn('1. XAMPP, Wampserver, or MySQL service is running.');
    console.warn('2. Credentials in backend/.env match your MySQL config.');
    console.warn('======================================================\n');
    throw error;
  }
}

// Accessor for the pool
function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initializeDatabase first.');
  }
  return pool;
}

module.exports = {
  initializeDatabase,
  getPool
};
