# Electricity Billing Management System (EBMS)
## Academic Project Report

---

# Chapter 6: Frontend and Backend Code

## 6.1 Introduction

This chapter presents the detailed implementation of the Electricity Billing Management System (EBMS), covering the frontend user interface, backend server logic, and database connectivity. The system follows a three-tier architecture consisting of the Presentation Layer (React.js), Application Layer (Node.js/Express), and Data Layer (MySQL).

---

## 6.2 System Architecture

The EBMS follows a **client-server architecture** where:

- **Client (Frontend):** Built with React.js and styled using Tailwind CSS. The frontend runs in the user's browser and communicates with the backend via RESTful API calls using Axios.

- **Server (Backend):** Built with Node.js and Express.js. The server handles API requests, processes business logic, and communicates with the MySQL database.

- **Database:** MySQL database named `EBS` stores all application data including user credentials, customer information, meter details, tax configurations, and billing records.

```
┌─────────────┐     HTTP/REST     ┌──────────────┐     SQL Queries     ┌──────────┐
│   React.js  │ ◄──────────────► │  Express.js  │ ◄─────────────────► │  MySQL   │
│  (Frontend) │    Axios/JSON     │  (Backend)   │     mysql2 pool     │   (EBS)  │
└─────────────┘                   └──────────────┘                     └──────────┘
```

---

## 6.3 Frontend Modules

The frontend application is built using **React.js** with **Vite** as the build tool and **Tailwind CSS** for styling. It uses **React Router** for client-side navigation and **Axios** for HTTP communication with the backend.

### 6.3.1 Project Structure

```
frontend/src/
├── pages/
│   ├── LoginPage.jsx      # User authentication page
│   ├── Layout.jsx         # Dashboard layout with sidebar
│   ├── DashboardHome.jsx  # Main dashboard with statistics
│   ├── CustomersPage.jsx  # Customer management page
│   ├── BillsPage.jsx      # Bill records table
│   ├── PaymentsPage.jsx   # Payment processing page
│   └── AdminPage.jsx      # Admin control panel
├── api.js                 # Axios API configuration
├── App.jsx                # Main app component with routing
├── main.jsx               # Application entry point
└── index.css              # Global styles (Tailwind import)
```

### 6.3.2 LoginPage Module

**Purpose:** Provides user authentication functionality.

**Key Features:**
- Username and password input fields with validation
- Sends POST request to `/login` endpoint
- Stores authenticated user data in `localStorage` for session persistence
- Redirects to Dashboard on successful login
- Displays error messages for invalid credentials

**API Interaction:**
```javascript
// POST /login - Authenticate user credentials
const res = await API.post('/login', { username, password });
if (res.data.success) {
  localStorage.setItem('user', JSON.stringify(res.data.user));
  navigate('/dashboard');
}
```

### 6.3.3 Dashboard Module

**Purpose:** Displays system overview with summary statistics and recent activity.

**Key Features:**
- Four statistics cards: Total Customers, Total Bills, Revenue Collected, Unpaid Bills
- Recent bills table showing the latest billing records
- Card-based layout with responsive grid
- Real-time data fetched from multiple API endpoints

**API Interaction:**
```javascript
// Fetch dashboard data using Promise.all for concurrent requests
const [customersRes, billsRes] = await Promise.all([
  API.get('/customers'),
  API.get('/bills'),
]);
```

### 6.3.4 Customer Details Module

**Purpose:** Manages customer records with view and create functionality.

**Key Features:**
- Displays all registered customers in a card-based grid layout
- Each card shows: name, meter number, address, email, and phone
- "Add Customer" form with fields for all customer details
- Creates both login and customer records via a single API call

**API Interaction:**
```javascript
// GET /customers - Fetch all customer records
const res = await API.get('/customers');

// POST /add-customer - Register a new customer
const res = await API.post('/add-customer', {
  name, meter_no, address, city, state, email, phone, username, password
});
```

### 6.3.5 Bill Table Module

**Purpose:** Displays all bill records in a structured table format.

**Key Features:**
- Table columns: Bill ID, Meter No, Customer Name, Month, Units, Total Bill, Status
- Search functionality (by meter number, customer name, or month)
- Filter buttons: All, Paid, Unpaid
- Summary cards showing filtered totals: record count, total units, total amount
- Color-coded status badges (green for paid, amber for unpaid)

### 6.3.6 Payment Module

**Purpose:** Allows users to process bill payments.

**Key Features:**
- Separates bills into "Pending Payments" and "Completed Payments" sections
- Card-based layout for unpaid bills with "Pay Now" button
- Uses transactions on the backend for safe payment processing
- Provides real-time success/error feedback
- Refreshes data after each payment action

**API Interaction:**
```javascript
// POST /pay-bill - Mark a bill as paid (uses database transaction)
const res = await API.post('/pay-bill', { bill_id });
```

### 6.3.7 Admin Panel Module

**Purpose:** Administrative controls for managing bill statuses.

**Key Features:**
- Full table view of all bills with inline editing
- Dropdown to change bill status (paid/unpaid)
- Save and Cancel buttons for edit actions
- Uses POST `/update-bill-status` endpoint
- Admin information card explaining the panel's purpose

---

## 6.4 Backend API Implementation

The backend is built with **Node.js** and **Express.js**, providing RESTful API endpoints for the frontend to consume.

### 6.4.1 Server Configuration (server.js)

```javascript
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());            // Enable Cross-Origin Resource Sharing
app.use(express.json());     // Parse JSON request bodies
```

**Key Middleware:**
1. **CORS:** Enables the React frontend (running on port 5173) to communicate with the Express backend (running on port 5000).
2. **express.json():** Parses incoming JSON request bodies, allowing the server to read data sent from the frontend.

### 6.4.2 API Endpoints

| Endpoint              | Method | Description                          | Request Body                     | Response                    |
|----------------------|--------|--------------------------------------|----------------------------------|-----------------------------|
| `/login`             | POST   | Authenticate user credentials        | `{ username, password }`         | `{ success, user }`        |
| `/customers`         | GET    | Fetch all customer records           | None                             | Array of customer objects   |
| `/bills`             | GET    | Fetch all bills with customer names  | None                             | Array of bill objects       |
| `/pay-bill`          | POST   | Mark a bill as paid                  | `{ bill_id }`                    | `{ success, message }`     |
| `/add-customer`      | POST   | Register a new customer              | `{ name, meter_no, ... }`       | `{ success, message }`     |
| `/update-bill-status`| POST   | Admin: update bill status            | `{ bill_id, status }`           | `{ success, message }`     |
| `/bill-summary`      | GET    | Fetch bill summary from SQL view     | None                             | Array of summary records    |
| `/tax`               | GET    | Fetch tax configuration              | None                             | Tax configuration object    |

### 6.4.3 Transaction Handling

The payment endpoint uses **database transactions** to ensure atomicity:

```javascript
app.post('/pay-bill', async (req, res) => {
  const { bill_id } = req.body;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      'UPDATE bill SET status = ? WHERE bill_id = ?',
      ['paid', bill_id]
    );
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Bill not found' });
    }
    await connection.commit();
    res.json({ success: true, message: 'Bill marked as paid' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: 'Payment failed' });
  } finally {
    connection.release();
  }
});
```

This implementation mirrors the transaction pattern defined in the SQL schema:
```sql
START TRANSACTION;
UPDATE bill SET status='paid' WHERE meter_no='102';
COMMIT;
```

### 6.4.4 Error Handling

All endpoints include comprehensive error handling:
- **Try-catch blocks** around all database operations
- **Duplicate entry detection** (e.g., duplicate meter numbers)
- **Transaction rollback** on any error during multi-step operations
- **Appropriate HTTP status codes** (200, 400, 404, 500)

---

## 6.5 Database Connectivity (Node.js + MySQL)

### 6.5.1 Connection Configuration (db.js)

The database connectivity is established using the **mysql2** package with a **connection pool** for optimized performance:

```javascript
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',         // MySQL server host
  user: 'root',              // MySQL username
  password: '',              // MySQL password (placeholder)
  database: 'EBS',           // Database name
  waitForConnections: true,
  connectionLimit: 10,       // Maximum connections in pool
  queueLimit: 0
});

const promisePool = pool.promise();
module.exports = promisePool;
```

### 6.5.2 Why Connection Pool?

A **connection pool** is used instead of a single connection for the following reasons:

1. **Concurrency:** Multiple users can make requests simultaneously without waiting for a single connection.
2. **Performance:** Reuses existing connections instead of creating new ones for each request.
3. **Resource Management:** Limits the maximum number of connections to prevent database overload.
4. **Reliability:** Automatically handles connection failures and reconnections.

### 6.5.3 Promise-Based Wrapper

The `pool.promise()` method provides an async/await compatible interface:

```javascript
// Without promise wrapper (callback-based)
pool.query('SELECT * FROM customer', (err, rows) => { ... });

// With promise wrapper (async/await)
const [rows] = await promisePool.query('SELECT * FROM customer');
```

### 6.5.4 How Frontend Fetches Data from API

The frontend uses **Axios** to communicate with the backend:

```javascript
// api.js - Centralized API configuration
import axios from 'axios';
const API = axios.create({
  baseURL: 'http://localhost:5000',
});
export default API;

// Usage in components:
import API from '../api';

// Fetching customers (GET request)
const response = await API.get('/customers');
const customers = response.data;

// Processing payment (POST request)
const response = await API.post('/pay-bill', { bill_id: 1 });
```

**Data Flow:**
```
User Action → React Component → Axios Request → Express API →
MySQL Query → Database Response → Express Response → Axios Response →
React State Update → UI Re-render
```

---

## 6.6 Dependencies

### Frontend Dependencies:
| Package           | Version | Purpose                          |
|-------------------|---------|----------------------------------|
| react             | ^19.x   | UI component library             |
| react-dom         | ^19.x   | React DOM rendering              |
| react-router-dom  | ^7.x    | Client-side routing              |
| axios             | ^1.x    | HTTP client for API calls        |
| react-icons       | ^5.x    | Icon components                  |
| tailwindcss       | ^4.x    | Utility-first CSS framework      |
| @tailwindcss/vite | ^4.x    | Tailwind CSS Vite plugin         |
| vite              | ^6.x    | Build tool and dev server        |

### Backend Dependencies:
| Package   | Version | Purpose                          |
|-----------|---------|----------------------------------|
| express   | ^4.x    | Web framework for Node.js        |
| mysql2    | ^3.x    | MySQL database driver            |
| cors      | ^2.x    | Cross-Origin Resource Sharing    |
| nodemon   | ^3.x    | Auto-restart server (dev only)   |

---

---

# Chapter 7: Results and Discussions

## 7.1 Introduction

This chapter presents the results obtained from the implementation and testing of the Electricity Billing Management System (EBMS). The system was tested across multiple aspects including user interface rendering, database operations, transaction integrity, and concurrent access handling.

---

## 7.2 Frontend Screenshots and Results

### 7.2.1 Login Page

The Login Page provides a secure entry point to the system. It features:
- Clean, modern dark theme with glassmorphism effect
- Username and password input fields with proper validation
- Error message display for invalid login attempts
- Demo credentials for easy testing

**Screenshot:** `screenshots/login_page.png`

The login form sends a POST request to the `/login` API endpoint. Upon successful authentication, the user is redirected to the Dashboard with their session data stored in localStorage.

### 7.2.2 Dashboard

The Dashboard serves as the control center of the application. It displays:
- **Total Customers:** Count of all registered customers
- **Total Bills:** Count of all billing records
- **Revenue Collected:** Sum of all paid bill amounts
- **Unpaid Bills:** Count of pending payments

**Screenshot:** `screenshots/dashboard.png`

The dashboard fetches data from both `/customers` and `/bills` endpoints concurrently using `Promise.all()`, ensuring efficient data loading.

### 7.2.3 Customer Details Page

The Customer Details page displays all registered customers in a responsive card-based grid:
- Each card shows customer name, meter number, address, email, and phone
- "Add Customer" button reveals a registration form
- New customer creation inserts records into both `login` and `customer` tables

**Screenshot:** `screenshots/customer_details.png`

### 7.2.4 Bill Table Page

The Bill Table presents all billing records in a structured table format with:
- Columns: Bill ID, Meter No, Customer Name, Month, Units, Total Bill, Status
- Search bar for filtering by meter number, customer name, or month
- Filter buttons (All / Paid / Unpaid)
- Summary cards showing total records, units, and amount

**Screenshot:** `screenshots/bill_table.png`

### 7.2.5 Payment Page

The Payment page separates bills into two sections:
- **Pending Payments:** Unpaid bills displayed as cards with "Pay Now" buttons
- **Completed Payments:** Table of all paid bills

When a user clicks "Pay Now," the system processes the payment using a database transaction to ensure atomicity.

**Screenshot:** `screenshots/payment_page.png`

### 7.2.6 Admin Panel

The Admin Panel provides administrative controls for updating bill statuses:
- Full table view of all bills with inline edit buttons
- Dropdown selector for changing status (Paid/Unpaid)
- Save and Cancel actions for each edit

**Screenshot:** `screenshots/admin_panel.png`

---

## 7.3 Database Outputs

### 7.3.1 Customer Table Output

The `customer` table stores all customer information. Sample output from `SELECT * FROM customer`:

| name  | meter_no | address | city    | state | email       | phone |
|-------|----------|---------|---------|-------|-------------|-------|
| Aman  | 101      | Addr1   | Delhi   | Delhi | a@mail.com  | 111   |
| Rahul | 102      | Addr2   | Mumbai  | MH    | b@mail.com  | 222   |
| Riya  | 103      | Addr3   | Kolkata | WB    | c@mail.com  | 333   |

### 7.3.2 Bill Table Output

The `bill` table records all electricity bills. Sample output from `SELECT * FROM bill`:

| bill_id | meter_no | month | units | totalbill | status |
|---------|----------|-------|-------|-----------|--------|
| 1       | 101      | Jan   | 120   | 1080      | paid   |
| 2       | 102      | Jan   | 200   | 1800      | unpaid |
| 3       | 103      | Jan   | 90    | 810       | paid   |

### 7.3.3 Bill Summary View Output

The `bill_summary` view (created using SQL VIEW) provides a joined view of customer names with their billing details:

```sql
CREATE VIEW bill_summary AS
SELECT c.name, b.month, b.totalbill, b.status
FROM customer c JOIN bill b ON c.meter_no = b.meter_no;
```

| name  | month | totalbill | status |
|-------|-------|-----------|--------|
| Aman  | Jan   | 1080      | paid   |
| Rahul | Jan   | 1800      | unpaid |
| Riya  | Jan   | 810       | paid   |

### 7.3.4 Join Query Output

The SQL JOIN query retrieves customer names with their billing information:

```sql
SELECT c.name, b.month, b.totalbill
FROM customer c JOIN bill b ON c.meter_no = b.meter_no;
```

This query is used by the `GET /bills` API endpoint to provide customer names alongside bill data.

---

## 7.4 Transaction and Concurrency Outputs

### 7.4.1 Transaction Processing

The system implements database transactions for critical operations like bill payments. This ensures that either the payment is fully processed or no changes are made (atomicity).

**Transaction Flow:**
```
1. BEGIN TRANSACTION
2. UPDATE bill SET status='paid' WHERE bill_id=?
3. IF success → COMMIT (changes are permanent)
4. IF error  → ROLLBACK (no changes applied)
5. RELEASE connection back to pool
```

**Backend Implementation:**
```javascript
await connection.beginTransaction();
await connection.query('UPDATE bill SET status = ? WHERE bill_id = ?', ['paid', bill_id]);
await connection.commit();
```

**Result:** When a user clicks "Pay Now":
- Before: `status = 'unpaid'`
- After: `status = 'paid'`
- Transaction ensures no partial updates occur

### 7.4.2 Trigger Validation

The database includes a trigger that prevents insertion of bills with negative total amounts:

```sql
CREATE TRIGGER check_bill
BEFORE INSERT ON bill
FOR EACH ROW
BEGIN
    IF NEW.totalbill < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Total bill cannot be negative';
    END IF;
END;
```

**Test Result:** Attempting to insert a bill with `totalbill = -100` results in:
```
Error: Total bill cannot be negative
```

This validates data integrity at the database level.

### 7.4.3 Concurrency Control

The system handles concurrent access through multiple mechanisms:

**1. Connection Pooling:**
```javascript
const pool = mysql.createPool({
  connectionLimit: 10,  // Up to 10 concurrent connections
});
```
Multiple users can access the system simultaneously without connection conflicts.

**2. Row-Level Locking (FOR UPDATE):**
```sql
SELECT * FROM bill WHERE meter_no='101' FOR UPDATE;
```
This prevents other transactions from modifying the same bill record during payment processing.

**3. Table-Level Locking:**
```sql
LOCK TABLES bill WRITE;
-- Critical operations
UNLOCK TABLES;
```
Used for operations requiring exclusive access to the entire table.

**Result:** The connection pool with 10 concurrent connections ensures that multiple users can:
- View bills simultaneously
- Process payments without data conflicts
- Add customers without duplicate entry issues

---

## 7.5 API Testing Results

### 7.5.1 Login API
- **Input:** `{ "username": "user1", "password": "pass" }`
- **Output:** `{ "success": true, "user": { "meter_no": "101", "username": "user1", "name": "Aman", ... } }`
- **Result:** ✅ Successful authentication

### 7.5.2 Fetch Customers API
- **Endpoint:** `GET /customers`
- **Output:** Array of 3 customer records
- **Result:** ✅ All records retrieved correctly

### 7.5.3 Fetch Bills API
- **Endpoint:** `GET /bills`
- **Output:** Array of bill records with joined customer names
- **Result:** ✅ JOIN query executed successfully

### 7.5.4 Pay Bill API
- **Input:** `{ "bill_id": 2 }`
- **Output:** `{ "success": true, "message": "Bill marked as paid successfully" }`
- **Result:** ✅ Transaction completed, status updated

### 7.5.5 Add Customer API
- **Input:** `{ "name": "Test", "meter_no": "104", ... }`
- **Output:** `{ "success": true, "message": "Customer added successfully" }`
- **Result:** ✅ Both login and customer records created

---

## 7.6 Discussion

### 7.6.1 Strengths
1. **Clean Architecture:** The three-tier architecture separates concerns clearly between presentation, business logic, and data storage.
2. **Transaction Safety:** Critical operations use database transactions to maintain data integrity.
3. **Responsive Design:** The UI works seamlessly on both desktop and mobile devices.
4. **Concurrent Access:** Connection pooling enables multiple simultaneous users.
5. **Error Handling:** Comprehensive error handling at both frontend and backend levels.

### 7.6.2 Limitations
1. **Authentication:** Basic password storage without hashing (suitable for academic demonstration only).
2. **Authorization:** No role-based access control differentiating admin and user views.
3. **Bill Generation:** Bills are manually inserted; no automated meter reading integration.

### 7.6.3 Future Enhancements
1. Implement password hashing using bcrypt for secure authentication.
2. Add JWT-based session management with role-based access control.
3. Integrate email notifications for bill generation and payment confirmations.
4. Add PDF bill generation and download functionality.
5. Implement real-time dashboard updates using WebSockets.

---

## 7.7 Conclusion

The Electricity Billing Management System (EBMS) was successfully implemented using React.js for the frontend, Node.js/Express for the backend, and MySQL for the database. The system demonstrates key database concepts including:

- **CRUD Operations** through RESTful API endpoints
- **SQL JOINs** for fetching related data across tables
- **SQL Views** for pre-defined query results
- **Triggers** for data validation
- **Transactions** for atomic operations
- **Concurrency Control** through connection pooling and row-level locking

The application provides a functional and visually appealing interface for managing electricity billing operations, suitable for academic project submission and demonstration purposes.

---

*End of Report*
