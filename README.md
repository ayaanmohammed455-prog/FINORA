# Finora — Smart Expense Tracker

A full-stack personal finance tracker built with React, Vite, Tailwind CSS, Node.js, Express and MongoDB. The interface is responsive and includes authentication, income/expense tracking, category budgets, savings goals, analytics, CSV/PDF exports and rule-based financial insights.

## Features

- JWT authentication with bcrypt password hashing
- User-specific transactions (income and expenses)
- Search and type filtering for transactions
- Monthly category budgets with actual spend and remaining balance
- Savings goals with contributions
- Dashboard with cash-flow charts, category breakdown and recent activity
- Analytics with monthly trends and category distribution
- Rule-based spending insights and an educational financial health indicator
- CSV transaction export and PDF financial summary
- Light/dark theme toggle
- Responsive desktop, tablet and mobile layouts

## Requirements

- Node.js 20 or later (LTS recommended)
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup on Windows / VS Code

1. Extract the project and open the `smart-expense-tracker` folder in VS Code.
2. Open a terminal in the project root.
3. Install the root helper dependency:

   ```bash
   npm install
   ```

4. Install backend and frontend dependencies:

   ```bash
   npm run install:all
   ```

5. Copy `server/.env.example` to `server/.env` and edit the values:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/smart_expense_tracker
   JWT_SECRET=use_a_long_random_secret_here
   CLIENT_URL=http://localhost:5173
   ```

   If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private and never commit it.

6. Start both applications from the project root:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5173` in your browser. Register an account to begin.

### Run services separately

Backend terminal:

```bash
cd server
npm run dev
```

Frontend terminal:

```bash
cd client
npm run dev
```

Backend health check: `http://localhost:5000/api/health`

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/transactions` | List/create transactions |
| PUT/DELETE | `/api/transactions/:id` | Update/delete transaction |
| GET/POST | `/api/budgets` | List/create monthly budgets |
| DELETE | `/api/budgets/:id` | Delete budget |
| GET/POST | `/api/goals` | List/create savings goals |
| PATCH | `/api/goals/:id/contribute` | Add a savings contribution |
| DELETE | `/api/goals/:id` | Delete goal |
| GET | `/api/analytics/summary` | Dashboard and analytics data |

All endpoints except `/api/health` and authentication routes require `Authorization: Bearer <token>`.

## Notes and scope

- Currency is displayed in Indian Rupees (INR).
- Smart insights are deterministic, rule-based calculations from the signed-in user's stored transactions; no paid AI API is required.
- The financial health score is an educational indicator, not a credit score or professional financial assessment.
- Receipt OCR, external AI chat, recurring transaction scheduling, push/email notifications and password reset delivery are planned extensions and are not included as working features in this initial build.
- Budget totals on the dashboard represent the category budgets created for the current month. Create a budget for each category you want to track.
- No demo user or fake transaction records are inserted automatically. Register and add your own test data.

## Production checklist

Before public deployment, configure a strong JWT secret, HTTPS, a production MongoDB database, restricted CORS origins, secure cookie/token strategy, backups, monitoring and automated tests. Review file upload/OCR handling before enabling receipt uploads.
