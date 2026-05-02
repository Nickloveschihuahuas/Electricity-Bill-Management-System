# Electricity Billing Management System (EBMS)

## Project Overview
A full-stack web application for managing electricity billing operations including customer management, bill generation, payment processing, and administrative controls.

## Tech Stack
- **Frontend:** React.js + Tailwind CSS (Vite)
- **Backend:** Node.js + Express.js
- **Database:** MySQL (using mysql2 package)

## Project Structure
```
ebms/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── pages/     # Page components
│   │   ├── api.js     # API configuration (Axios)
│   │   ├── App.jsx    # Main app with routing
│   │   └── main.jsx   # Entry point
│   └── package.json
├── backend/           # Express backend server
│   ├── db.js          # MySQL database connectivity
│   ├── server.js      # Express server with API endpoints
│   └── package.json
├── database/          # Database directory (SQL created separately)
├── screenshots/       # Application screenshots
├── report/            # Academic report
│   └── report.md      # Full project report (Chapters 6 & 7)
└── ebms.sql           # Database schema & sample data
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MySQL Server
- npm

### 1. Setup Database
```bash
mysql -u root -p < ebms.sql
```

### 2. Start Backend
```bash
cd backend
npm install
npm start
```
Server runs on: http://localhost:5000

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs on: http://localhost:5173

## API Endpoints
| Method | Endpoint            | Description              |
|--------|---------------------|--------------------------|
| POST   | /login              | User authentication      |
| GET    | /customers          | Fetch all customers      |
| GET    | /bills              | Fetch all bills          |
| POST   | /pay-bill           | Mark bill as paid        |
| POST   | /add-customer       | Insert new customer      |
| POST   | /update-bill-status | Admin: update bill status|
| GET    | /bill-summary       | Fetch bill summary view  |
| GET    | /tax                | Fetch tax configuration  |

## Demo Credentials
- Username: `user1`
- Password: `pass`
