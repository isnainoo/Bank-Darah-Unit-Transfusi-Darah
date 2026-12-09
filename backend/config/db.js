const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_bank_darah',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
  .then((conn) => {
    console.log('✅ Terhubung ke Database MySQL: db_bank_darah');
    conn.release();
  })
  .catch((err) => {
    console.error('❌ Gagal terhubung ke MySQL:', err.message);
  });

module.exports = pool;