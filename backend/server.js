// =============================================
// server.js - Express Backend Server
// =============================================
// Main server file for EBMS backend.
// Sets up Express, enables CORS for frontend
// communication, and defines all API endpoints.
// =============================================

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const db = require('./db'); // Import database connectivity

// JWT secret (set via env in production)
const JWT_SECRET = process.env.JWT_SECRET || 'ebms_dev_secret';

const app = express();
const PORT = process.env.PORT || 5001;

// ---- Middleware ----
app.use(cors());              // Enable Cross-Origin Resource Sharing
app.use(express.json());       // Parse incoming JSON request bodies

// ---- Auth Middleware ----
function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  const token = auth.split(' ')[1];
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

function authorizeAdmin(req, res, next) {
  if (req.user && req.user.user_type === 'admin') return next();
  return res.status(403).json({ error: 'Admin access required' });
}

// =============================================
// API ENDPOINTS
// =============================================

// ------ LOGIN ENDPOINT ------
// POST /login → Validate user credentials
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await db.query(
      'SELECT * FROM login WHERE username = ? AND password = ?',
      [username, password]
    );
    if (rows.length > 0) {
      // Issue JWT and return user details (without password)
      const rawUser = rows[0];
      const user = { ...rawUser };
      if (user.password) delete user.password;
      const token = jwt.sign({ username: user.username, meter_no: user.meter_no, user_type: user.user_type }, JWT_SECRET, { expiresIn: '8h' });
      res.json({ success: true, user, token });
    } else {
      res.json({ success: false, message: 'Invalid username or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ------ GET /customers → Fetch all customers ------
// Retrieves all customer records from the customer table
app.get('/customers', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM customer');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// ------ GET /bills → Fetch all bills ------
// Retrieves all bill records joined with customer names
app.get('/bills', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.bill_id, b.meter_no, c.name AS customer_name, 
              b.month, b.units, b.totalbill, b.status 
       FROM bill b 
       JOIN customer c ON b.meter_no = c.meter_no 
       ORDER BY b.bill_id DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching bills:', error);
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
});

// ------ POST /pay-bill → Update bill status to "paid" ------
// Uses a transaction to ensure atomicity (as shown in ebms.sql)
app.post('/pay-bill', async (req, res) => {
  const { bill_id } = req.body;
  const connection = await db.getConnection();
  try {
    // Start a transaction for safe payment processing
    await connection.beginTransaction();

    // Update bill status to 'paid'
    const [result] = await connection.query(
      'UPDATE bill SET status = ? WHERE bill_id = ?',
      ['paid', bill_id]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Bill not found' });
    }

    // Commit the transaction
    await connection.commit();
    res.json({ success: true, message: 'Bill marked as paid successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  } finally {
    connection.release(); // Release connection back to pool
  }
});

// ------ POST /add-customer → Insert new customer ------
// First creates a login record, then creates the customer record
app.post('/add-customer', async (req, res) => {
  const { name, meter_no, address, city, state, email, phone, username, password } = req.body;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Insert into login table first (foreign key dependency)
    await connection.query(
      'INSERT INTO login (meter_no, username, name, password, user_type) VALUES (?, ?, ?, ?, ?)',
      [meter_no, username, name, password, 'user']
    );

    // Insert into customer table
    await connection.query(
      'INSERT INTO customer (name, meter_no, address, city, state, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, meter_no, address, city, state, email, phone]
    );

    await connection.commit();
    res.json({ success: true, message: 'Customer added successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error adding customer:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Meter number or username already exists' });
    } else {
      res.status(500).json({ error: 'Failed to add customer' });
    }
  } finally {
    connection.release();
  }
});

// ------ POST /add-bill → Insert a new bill ------
// Expects: { meter_no, month, units, totalbill, status? }
app.post('/add-bill', async (req, res) => {
  const { meter_no, month, units, totalbill, status = 'unpaid' } = req.body;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      'INSERT INTO bill (meter_no, month, units, totalbill, status) VALUES (?, ?, ?, ?, ?)',
      [meter_no, month, units, totalbill, status]
    );

    await connection.commit();
    res.json({ success: true, bill_id: result.insertId, message: 'Bill added successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error adding bill:', error);
    res.status(500).json({ error: 'Failed to add bill' });
  } finally {
    connection.release();
  }
});

// ------ POST /update-bill-status → Admin: update bill status ------
// Admin endpoint to update the status of any bill
app.post('/update-bill-status', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { bill_id, status } = req.body;
    const [result] = await db.query(
      'UPDATE bill SET status = ? WHERE bill_id = ?',
      [status, bill_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    res.json({ success: true, message: `Bill status updated to "${status}"` });
  } catch (error) {
    console.error('Error updating bill status:', error);
    res.status(500).json({ error: 'Failed to update bill status' });
  }
});

// ------------------ Admin Routes ------------------
// All admin routes are under /admin and protected by JWT + admin check

// GET /admin/users -> list users (no passwords)
app.get('/admin/users', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT username, name, meter_no, user_type FROM login');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /admin/create-admin -> create a new admin user
app.post('/admin/create-admin', authenticate, authorizeAdmin, async (req, res) => {
  const { username, password, name, meter_no } = req.body;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      'INSERT INTO login (meter_no, username, name, password, user_type) VALUES (?, ?, ?, ?, ?)',
      [meter_no || null, username, name, password, 'admin']
    );
    await connection.commit();
    res.json({ success: true, message: 'Admin user created' });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating admin:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  } finally {
    connection.release();
  }
});

// DELETE /admin/users/:username -> delete a user by username
app.delete('/admin/users/:username', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { username } = req.params;
    const [result] = await db.query('DELETE FROM login WHERE username = ?', [username]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// GET /admin/bill-stats -> simple aggregates for dashboard
app.get('/admin/bill-stats', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM bill');
    const [[{ paid }]] = await db.query("SELECT COUNT(*) as paid FROM bill WHERE status = 'paid'");
    const [[{ unpaid }]] = await db.query("SELECT COUNT(*) as unpaid FROM bill WHERE status = 'unpaid'");
    const [[{ revenue }]] = await db.query("SELECT IFNULL(SUM(totalbill),0) as revenue FROM bill WHERE status = 'paid'");
    const [[{ avg_bill }]] = await db.query('SELECT IFNULL(AVG(totalbill),0) as avg_bill FROM bill');
    res.json({ total, paid, unpaid, revenue, avg_bill });
  } catch (error) {
    console.error('Error fetching bill stats:', error);
    res.status(500).json({ error: 'Failed to fetch bill stats' });
  }
});

// GET /admin/export-bills -> exports all bills as CSV
app.get('/admin/export-bills', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bill');
    if (!rows.length) return res.status(204).send();
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(','))).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bills.csv"');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting bills:', error);
    res.status(500).json({ error: 'Failed to export bills' });
  }
});

// ------ GET /bill-summary → Fetch bill summary view ------
// Uses the bill_summary view created in ebms.sql
app.get('/bill-summary', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bill_summary');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching bill summary:', error);
    res.status(500).json({ error: 'Failed to fetch bill summary' });
  }
});

// ------ GET /tax → Fetch tax configuration ------
app.get('/tax', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tax');
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching tax info:', error);
    res.status(500).json({ error: 'Failed to fetch tax info' });
  }
});

// ---- Start Server ----
app.listen(PORT, () => {
  console.log(`🚀 EBMS Backend Server running on http://localhost:${PORT}`);
});
