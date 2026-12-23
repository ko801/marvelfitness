# Marvel Fitness

A private gym management application for the Marvel Fitness Club owner.

## Features

- Owner login, forgot password, and password reset
- Dashboard with member statistics, revenue, and pending fees
- Member registration, editing, and deactivation
- Payment recording and payment history
- Monthly dues, including unpaid dues for expired memberships
- Owner account password settings

## Technology

- React and Vite
- Node.js and Express
- MongoDB and Mongoose
- JWT authentication
- Axios

## Local setup

### 1. Backend

```bash
cd server
npm install
```

Create `server/.env` with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
EMAIL_USER=your_gmail_address
EMAIL_APP_PASSWORD=your_gmail_app_password
```

Start the backend:

```bash
npm run dev
```

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Important data and security notes

- There is no public owner sign-up page. Use the existing owner account.
- Never commit `.env` files, database connection strings, passwords, JWT secrets, or email app passwords.
- Keep real gym records in the configured MongoDB database. Source-code changes and GitHub commits do not delete database records.
- Before removing any database record, verify that it is test data and that it has no real payment history.
- Do not run destructive database reset commands on the live gym database.

## Developer

Komal Yadav — [GitHub](https://github.com/ko801)
