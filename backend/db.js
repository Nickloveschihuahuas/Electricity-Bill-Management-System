// =============================================
// db.js - MySQL Database Connectivity File
// =============================================
// This file establishes a connection pool to the
// MySQL database 'EBS' using the mysql2 package.
// A pool is used instead of a single connection
// for better performance and concurrency handling.
// =============================================

const mysql = require('mysql2');

// Create a connection pool to the MySQL database
// Pool maintains multiple connections for concurrent requests
const pool = mysql.createPool({
  host: 'localhost',       // MySQL server host
  user: 'root',            // MySQL username
  password: '',            // MySQL password (leave blank or set your password)
  database: 'EBS',         // Database name as defined in ebms.sql
  waitForConnections: true,
  connectionLimit: 10,     // Maximum number of connections in pool
  queueLimit: 0
});

// Use promise-based wrapper for async/await support
const promisePool = pool.promise();

// Test the database connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Connected to MySQL database "EBS" successfully');
  connection.release(); // Release connection back to pool
});

// Export the promise pool for use in routes
module.exports = promisePool;
