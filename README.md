# Subscription Management Dashboard

A mini SaaS admin dashboard built with React (Vite) and Node.js/Express.

## Features

- **Authentication**: JWT-based login and registration.
- **Subscriptions**: Users can view plans and subscribe.
- **Dashboard**: Users can view their active subscription status.
- **Admin**: Admin users can view all subscriptions.
- **Responsive UI**: Built with TailwindCSS and Lucide React icons.
- **State Management**: Redux Toolkit for managing auth and subscription state.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Redux Toolkit, React Router DOM, Axios
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, Joi
- **Database**: MongoDB

## Prerequisites

- Node.js (v14 or higher)
- MongoDB running locally or a connection string

## Installation & Setup

1. **Clone the repository** (if not already there).

2. **Install Dependencies**:
   
   Run the following command in the root directory to install dependencies for both client and server:
   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

3. **Environment Setup**:
   
   Ensure you have a `.env` file in the `server` directory with:
   ```
   MONGO_URI=mongodb://localhost:27017/subscription-db
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key
   ```

4. **Seed the Database**:
   
   Populate the database with initial plans:
   ```bash
   npm run seed
   ```
   *Note: This runs `node server/seed.js`.*

5. **Run the Application**:
   
   From the root directory, run:
   ```bash
   npm run dev
   ```
   This will start both the backend (port 5000) and frontend (port 5173) concurrently.

## Troubleshooting

- If you encounter "command not found" errors for `node` or `npm`, please ensure Node.js is correctly installed and added to your system PATH.
- If the frontend cannot connect to the backend, check if the proxy in `vite.config.js` matches the backend port (default 5000).

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/plans`
- `POST /api/subscriptions/:planId`
- `GET /api/subscriptions/my-subscription`
- GET /api/subscriptions/admin/all

## Contact

- **Name**: [Your Name]
- **Email**: [Your Email]

