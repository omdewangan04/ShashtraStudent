# 📚 Shashtra Learning Platform

A production-ready Learning Management System (LMS) built with Next.js 14, Node.js/Express, and MongoDB Atlas.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Auth | JWT (JSON Web Tokens) |
| File Uploads | Cloudinary |
| State Management | Zustand |
| Charts | Recharts |
| ORM | Mongoose |

---

## 📁 Project Structure

```
shashtra/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   └── cloudinary.js      # Cloudinary + multer config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── courseController.js
│   │   │   ├── quizController.js
│   │   │   ├── progressController.js
│   │   │   ├── userController.js
│   │   │   └── analyticsController.js
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT middleware + role guards
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Course.js          # Embedded modules + lessons
│   │   │   ├── Quiz.js
│   │   │   ├── Progress.js
│   │   │   ├── QuizAttempt.js
│   │   │   └── ActivityLog.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── courses.js
│   │   │   ├── quizzes.js
│   │   │   ├── progress.js
│   │   │   ├── users.js
│   │   │   └── analytics.js
│   │   ├── seed/
│   │   │   └── seed.js            # Demo data seeder
│   │   ├── utils/
│   │   │   └── generateToken.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx           # Public homepage
    │   │   ├── layout.tsx
    │   │   ├── globals.css
    │   │   ├── auth/login/page.tsx
    │   │   ├── dashboard/
    │   │   │   ├── layout.tsx     # Protected student layout
    │   │   │   ├── page.tsx       # Student dashboard
    │   │   │   ├── courses/page.tsx
    │   │   │   ├── courses/[courseId]/page.tsx  # Course viewer
    │   │   │   ├── analytics/page.tsx
    │   │   │   └── account/page.tsx
    │   │   └── admin/
    │   │       ├── layout.tsx     # Protected admin layout
    │   │       ├── page.tsx       # Admin dashboard
    │   │       ├── courses/page.tsx
    │   │       ├── quizzes/page.tsx
    │   │       ├── students/page.tsx
    │   │       └── analytics/page.tsx
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── ThemeProvider.tsx
    │   │   │   ├── PublicNavbar.tsx
    │   │   │   ├── PublicFooter.tsx
    │   │   │   ├── DashboardSidebar.tsx
    │   │   │   └── DashboardHeader.tsx
    │   │   ├── admin/
    │   │   │   ├── CourseFormModal.tsx
    │   │   │   ├── StudentFormModal.tsx
    │   │   │   └── QuizFormModal.tsx
    │   │   ├── quiz/
    │   │   │   └── QuizModal.tsx
    │   │   └── course/
    │   │       └── CertificateModal.tsx
    │   ├── lib/
    │   │   ├── api.ts             # Axios instance
    │   │   └── utils.ts
    │   ├── store/
    │   │   └── authStore.ts       # Zustand auth store
    │   └── types/
    │       └── index.ts
    ├── .env.example
    ├── next.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier works)

---

### 1. Clone & Install

```bash
# Backend
cd shashtra/backend
npm install

# Frontend
cd shashtra/frontend
npm install
```

---

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

Fill in your values:

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas — get from mongodb.com/atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shashtra?retryWrites=true&w=majority

# JWT — generate a strong random secret (min 32 chars)
JWT_SECRET=your_super_secret_jwt_key_here_minimum_32_chars
JWT_EXPIRES_IN=7d

# Cloudinary — get from cloudinary.com dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@shashtra.com
ADMIN_PASSWORD=Admin@123456
```

**Frontend** — copy `.env.example` to `.env.local`:

```bash
cd frontend
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=Shashtra Learning Platform
```

---

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- Admin account: `admin@shashtra.com` / `Admin@123456`
- Viewer account: `viewer@shashtra.com` / `Viewer@123456`
- 5 demo students: `arjun@example.com` / `Student@123` (and similar)
- 3 courses with modules and lessons
- 2 quizzes with MCQ questions
- Sample progress and activity data

---

### 4. Run the Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

---

## 🔑 Roles & Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@shashtra.com | Admin@123456 | Full admin panel + CRUD |
| Viewer | viewer@shashtra.com | Viewer@123456 | Admin panel analytics only |
| Student | arjun@example.com | Student@123 | Student dashboard |
| Student | priya@example.com | Student@123 | Student dashboard |

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get current user |
| PUT | `/api/auth/profile` | ✅ | Update profile |
| PUT | `/api/auth/change-password` | ✅ | Change password |

### Courses
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/courses` | ❌ | Get published courses |
| GET | `/api/courses/admin/all` | Admin | Get all courses |
| GET | `/api/courses/:id` | ✅ | Get course details |
| POST | `/api/courses` | Admin | Create course |
| PUT | `/api/courses/:id` | Admin | Update course |
| DELETE | `/api/courses/:id` | Admin | Delete course |

### Progress
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/progress/my` | Student | Get my progress |
| GET | `/api/progress/:courseId` | ✅ | Get course progress |
| POST | `/api/progress/:courseId/lesson/:lessonId/complete` | Student | Mark lesson complete |

### Quizzes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/quizzes/:id` | ✅ | Get quiz |
| POST | `/api/quizzes/:id/submit` | ✅ | Submit quiz attempt |
| GET | `/api/quizzes/:id/attempts` | ✅ | Get my attempts |
| POST | `/api/quizzes` | Admin | Create quiz |

### Users (Admin)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | Admin | List students |
| POST | `/api/users` | Admin | Create student |
| PUT | `/api/users/:id` | Admin | Update student |
| PUT | `/api/users/:id/reset-password` | Admin | Reset password |
| DELETE | `/api/users/:id` | Admin | Delete student |
| POST | `/api/users/:id/assign-course` | Admin | Assign course |

### Analytics
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/dashboard` | Admin | Admin stats |
| GET | `/api/analytics/student` | Student | Student stats |
| GET | `/api/analytics/student/:id` | Admin | Track student |

---

## 🌐 Deployment

### Backend — Deploy to Railway / Render / Heroku

1. Push backend to a Git repository
2. Connect to Railway/Render
3. Set all environment variables from `.env.example`
4. Set `NODE_ENV=production`
5. Deploy — build command: `npm install`, start: `npm start`

### Frontend — Deploy to Vercel

```bash
cd frontend
npx vercel
```

Or connect GitHub repo to Vercel dashboard and:
- Set `NEXT_PUBLIC_API_URL` to your production backend URL
- Deploy

### MongoDB Atlas
- Create a free M0 cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
- Add your server IP to IP Allowlist (or use `0.0.0.0/0` for all)
- Copy the connection string to `MONGODB_URI`

### Cloudinary
- Create free account at [cloudinary.com](https://cloudinary.com)
- Copy Cloud Name, API Key, API Secret from dashboard

---

## ✨ Features

### Student
- 🔐 JWT login (admin-created accounts only)
- 📚 Course library with search & filter
- 🎬 Video player + PDF viewer + Notes
- ✅ Lesson completion tracking
- 📝 MCQ quizzes with auto-grading
- 🔓 Sequential module unlocking on quiz pass
- 📊 Learning analytics dashboard
- 🏆 Certificate generation on course completion
- 👤 Profile management

### Admin
- 🎛️ Full course CRUD with module/lesson builder
- 👥 Student management (create, edit, deactivate, reset password)
- 📋 Quiz builder with MCQ questions
- 📈 Platform analytics with charts
- 🔄 Real-time activity tracking
- 👁️ Viewer role for analytics-only access

---

## 🔒 Security Features

- bcrypt password hashing (12 rounds)
- JWT with expiry
- Rate limiting (200 req/15min general, 10/15min for login)
- Helmet.js security headers
- CORS configured for frontend only
- Role-based access control (admin/viewer/student)
- Account deactivation support

---

## 📄 License

MIT License — free to use for personal and commercial projects.
