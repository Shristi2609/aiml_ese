# CivicAI — AI-Based Smart Complaint Management System

> **AI308B ESE Project | B.Tech 4th Semester | Even Sem 2025-26**

A full-stack MERN application for registering, tracking, and AI-analyzing civic complaints using OpenRouter AI.

---

## 🌐 Live URLs
- **Frontend**: _Add Render URL after deployment_
- **Backend API**: _Add Render URL after deployment_

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Authentication | JWT + bcrypt (Register, Login, Protected Routes) |
| 📋 Complaint Registration | Name, Email, Title, Description, Category, Location |
| 📊 Complaint Tracking | Filter by category/status, search by location |
| 🤖 AI Analysis | Priority, Department, Summary, Auto-Response via OpenRouter |
| 🛡️ Secure | JWT middleware, bcrypt password hashing, error handling |

---

## 🗂️ Folder Structure

```
ese_aiml/
├── backend/
│   ├── controllers/    # authController, complaintController, aiController
│   ├── middleware/     # authMiddleware, errorMiddleware
│   ├── models/         # User.js, Complaint.js
│   ├── routes/         # authRoutes, complaintRoutes, aiRoutes
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── api/        # axios.js
        ├── components/ # Navbar, ProtectedRoute, ComplaintCard
        ├── context/    # AuthContext.jsx
        └── pages/      # Login, Register, Dashboard, ComplaintForm, etc.
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account

### Backend Setup
```bash
cd backend
npm install
# Create .env with MONGODB_URI, JWT_SECRET, OPENROUTER_API_KEY, PORT
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
# Create .env with VITE_API_URL=http://localhost:5000
npm run dev
```

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, get JWT |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/complaints` | Yes | Add complaint |
| GET | `/api/complaints` | Yes | Get all (filter by `?category=&status=`) |
| GET | `/api/complaints/search?location=` | Yes | Search by location |
| GET | `/api/complaints/:id` | Yes | Get single complaint |
| PUT | `/api/complaints/:id` | Yes | Update status |
| DELETE | `/api/complaints/:id` | Yes | Delete complaint |
| POST | `/api/ai/analyze` | Yes | AI analysis |
| GET | `/api/health` | No | Health check |

---

## 🤖 AI Features (OpenRouter)

- **Priority Detection**: Low / Medium / High / Critical
- **Department Recommendation**: Suggests the responsible government department
- **Complaint Summary**: 2-sentence AI summary
- **Auto-Response**: Professional response message for the complainant

---

## 🔐 Authentication Flow

1. User registers → password bcrypt-hashed → JWT returned
2. JWT stored in `localStorage` via AuthContext
3. All protected API calls send `Authorization: Bearer <token>`
4. Backend middleware verifies token

---

## 🏗️ Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, React Hot Toast, React Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas + Mongoose
- **AI**: OpenRouter API (Mistral 7B)
- **Auth**: JWT + bcrypt
- **Deployment**: Render

---

## 📋 MongoDB Schema

```js
{
  name: String,        // required
  email: String,       // required, validated
  title: String,       // required
  description: String, // required, min 10 chars
  category: String,    // enum of 10 categories
  location: String,    // required
  status: String,      // 'Pending' | 'In Progress' | 'Resolved' | 'Rejected'
  aiAnalysis: {
    priority: String,  // 'Low' | 'Medium' | 'High' | 'Critical'
    department: String,
    summary: String,
    autoResponse: String,
    analyzedAt: Date
  },
  createdAt: Date
}
```

---

## 👨‍💻 Author

Student | B.Tech AI & ML | 4th Semester
