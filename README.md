# She Can Foundation — Full Stack MERN App

A complete MERN stack web application for the She Can Foundation with:
- Public contact form with real-time validation
- MongoDB database integration
- JWT authentication
- Admin panel to manage submissions
- RESTful API with security middleware

---

## 🗂 Project Structure

```
shecan/
├── backend/
│   ├── controllers/   # authController, contactController, adminController
│   ├── middleware/    # JWT auth middleware
│   ├── models/        # Contact, User (Mongoose schemas)
│   ├── routes/        # auth, contact, admin routes
│   ├── server.js      # Express entry point
│   └── .env.example   # Environment variable template
└── frontend/
    └── src/
        ├── context/   # AuthContext (React Context + JWT)
        ├── pages/     # HomePage, AdminLogin, AdminDashboard
        ├── utils/     # Axios instance with interceptors
        └── App.jsx    # Router setup
```

---

## ⚡ Quick Start

### 1. Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd backend
cp .env.example .env       # Edit values, especially MONGODB_URI & JWT_SECRET
npm install
npm run dev                 # Starts on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev                 # Starts on http://localhost:5173
```

---

## 🔑 Default Admin Credentials
Set in `backend/.env`:
- **Email:** `admin@shecanfoundation.org`
- **Password:** `Admin@123456`

> ⚠️ Change these before deploying to production!

---

## 🌐 API Endpoints

### Public
| Method | Endpoint       | Description            |
|--------|----------------|------------------------|
| POST   | /api/contact   | Submit contact form    |
| GET    | /api/health    | Health check           |

### Auth
| Method | Endpoint         | Description        |
|--------|------------------|--------------------|
| POST   | /api/auth/login  | Admin login        |
| GET    | /api/auth/me     | Get current user   |

### Admin (requires Bearer token)
| Method | Endpoint                          | Description            |
|--------|-----------------------------------|------------------------|
| GET    | /api/admin/contacts               | List all submissions   |
| GET    | /api/admin/stats                  | Dashboard statistics   |
| PATCH  | /api/admin/contacts/:id/status    | Update status          |
| PATCH  | /api/admin/contacts/:id/notes     | Add admin notes        |
| DELETE | /api/admin/contacts/:id           | Delete submission      |

---

## 🛡 Security Features
- **Helmet.js** — HTTP security headers
- **Rate limiting** — 100 req/15min globally, 10 req/15min on form submissions
- **JWT Auth** — 7-day expiry tokens, protected admin routes
- **express-validator** — Server-side input validation
- **bcryptjs** — Password hashing (12 rounds)
- **CORS** — Restricted to frontend origin

## ✅ Form Validation
Validated both client-side (React) and server-side (express-validator):
- **Name**: Required, 2–100 chars, letters/spaces/hyphens only
- **Email**: Required, valid email format
- **Message**: Required, 10–2000 characters

---

## 🚀 Tech Stack
| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React 18, React Router 6, Axios    |
| Backend   | Node.js, Express 4                 |
| Database  | MongoDB, Mongoose                  |
| Auth      | JWT, bcryptjs                      |
| Tooling   | Vite, nodemon, morgan, helmet      |
