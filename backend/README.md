# 📚 Shashtra Learning Platform — Backend API

Production-ready LMS backend built with Node.js, Express, MongoDB Atlas, Mongoose, JWT, and Cloudinary.

---

## 🚀 Quick Start

```bash
cd backend
npm install
cp .env.example .env       # Fill in your credentials
npm run seed               # Seed database with test data
npm run dev                # Start development server
```

---

## 🔐 Default Credentials (after seed)

| Role    | Email                   | Password       |
|---------|-------------------------|----------------|
| Admin   | admin@shashtra.com      | Admin@123456   |
| Viewer  | viewer@shashtra.com     | Viewer@123456  |
| Student | arjun@student.com       | Student@123    |
| Student | priya@student.com       | Student@123    |

---

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js                  # MongoDB connection
│   └── cloudinary.js          # Cloudinary config
├── controllers/
│   ├── authController.js      # Auth & user management
│   ├── courseController.js    # Course/module/lesson CRUD
│   ├── quizController.js      # Quiz system with auto-evaluation
│   ├── progressController.js  # Progress tracking
│   ├── analyticsController.js # Analytics
│   └── uploadController.js    # File uploads
├── middleware/
│   ├── auth.js                # JWT protect + authorize
│   ├── errorHandler.js        # Centralized error handler
│   ├── upload.js              # Multer + Cloudinary
│   └── validate.js            # Field validation
├── models/
│   ├── User.js                # User model (admin/viewer/student)
│   ├── Course.js              # Course + Module + Lesson models
│   ├── Quiz.js                # Quiz with MCQ questions
│   ├── Progress.js            # Progress tracking
│   └── ActivityLog.js         # Activity logging
├── routes/
│   ├── authRoutes.js
│   ├── courseRoutes.js
│   ├── quizRoutes.js
│   ├── progressRoutes.js
│   ├── uploadRoutes.js
│   └── analyticsRoutes.js
├── utils/
│   ├── asyncHandler.js        # Async error wrapper
│   ├── AppError.js            # Custom error class
│   ├── sendResponse.js        # Standardized responses
│   ├── generateToken.js       # JWT token generator
│   └── objectIdValidator.js   # ObjectId validation (prevents CastError)
├── seed/
│   └── seed.js                # Database seeder
├── app.js                     # Express app setup
├── server.js                  # Server entry point
├── .env.example
└── package.json
```

---

## 🌐 API Reference

### Auth Routes — `/api/auth`

| Method | Endpoint                  | Auth    | Role    | Description              |
|--------|---------------------------|---------|---------|--------------------------|
| POST   | `/login`                  | ❌      | —       | Login                    |
| POST   | `/register-admin`         | ❌      | —       | Register first admin     |
| POST   | `/create-student`         | ✅      | admin   | Create student/viewer    |
| GET    | `/me`                     | ✅      | any     | Get current user         |
| GET    | `/users`                  | ✅      | admin   | List all users           |
| PUT    | `/users/:id`              | ✅      | admin   | Update user              |
| DELETE | `/users/:id`              | ✅      | admin   | Delete user              |

### Course Routes — `/api/courses`

| Method | Endpoint                                              | Auth | Role    | Description           |
|--------|-------------------------------------------------------|------|---------|-----------------------|
| POST   | `/`                                                   | ✅   | admin   | Create course         |
| GET    | `/`                                                   | ✅   | any     | List courses          |
| GET    | `/:id`                                                | ✅   | any     | Get course details    |
| PUT    | `/:id`                                                | ✅   | admin   | Update course         |
| DELETE | `/:id`                                                | ✅   | admin   | Delete course         |
| POST   | `/:id/assign`                                         | ✅   | admin   | Assign to students    |
| POST   | `/:id/modules`                                        | ✅   | admin   | Add module            |
| PUT    | `/:id/modules/:moduleId`                              | ✅   | admin   | Update module         |
| DELETE | `/:id/modules/:moduleId`                              | ✅   | admin   | Delete module         |
| POST   | `/:id/modules/:moduleId/lessons`                      | ✅   | admin   | Add lesson            |
| PUT    | `/:id/modules/:moduleId/lessons/:lessonId`            | ✅   | admin   | Update lesson         |
| DELETE | `/:id/modules/:moduleId/lessons/:lessonId`            | ✅   | admin   | Delete lesson         |

### Quiz Routes — `/api/quizzes`

| Method | Endpoint              | Auth | Role    | Description           |
|--------|-----------------------|------|---------|-----------------------|
| POST   | `/`                   | ✅   | admin   | Create quiz           |
| GET    | `/:id`                | ✅   | any     | Get quiz              |
| PUT    | `/:id`                | ✅   | admin   | Update quiz           |
| DELETE | `/:id`                | ✅   | admin   | Delete quiz           |
| POST   | `/:id/submit`         | ✅   | student | Submit answers        |
| GET    | `/course/:courseId`   | ✅   | any     | Get quizzes by course |

### Progress Routes — `/api/progress`

| Method | Endpoint                                          | Auth | Role          | Description                      |
|--------|---------------------------------------------------|------|---------------|----------------------------------|
| GET    | `/my`                                             | ✅   | student       | My progress (all courses)        |
| GET    | `/:courseId`                                      | ✅   | student       | Course progress                  |
| **POST** | `/:courseId/lesson/:lessonId/complete`          | ✅   | student       | **Mark lesson complete** ⭐     |
| GET    | `/student/:studentId`                             | ✅   | admin/viewer  | Student progress                 |
| POST   | `/:courseId/module/:moduleId/unlock-next`         | ✅   | student       | Unlock next module               |
| GET    | `/analytics`                                      | ✅   | admin/viewer  | Progress analytics               |

**Complete Lesson Request Body:**
```json
{
  "moduleId": "<ObjectId>",
  "timeSpent": 300
}
```

### Upload Routes — `/api/upload`

| Method | Endpoint     | Auth | Role  | Description          |
|--------|--------------|------|-------|----------------------|
| POST   | `/thumbnail` | ✅   | admin | Upload course image  |
| POST   | `/video`     | ✅   | admin | Upload video lesson  |
| POST   | `/pdf`       | ✅   | admin | Upload PDF lesson    |
| POST   | `/avatar`    | ✅   | any   | Upload user avatar   |

### Analytics Routes — `/api/analytics`

| Method | Endpoint               | Auth | Role         | Description             |
|--------|------------------------|------|--------------|-------------------------|
| GET    | `/dashboard`           | ✅   | admin/viewer | Dashboard stats         |
| GET    | `/activity`            | ✅   | admin/viewer | Activity over time      |
| GET    | `/course/:courseId`    | ✅   | admin/viewer | Course analytics        |
| GET    | `/student/:studentId`  | ✅   | admin/viewer | Student analytics       |

---

## 🔒 Security

- **Helmet** — secure HTTP headers
- **CORS** — configurable cross-origin
- **Rate Limiting** — 300 req/15min global, 20 req/15min for auth
- **Mongo Sanitize** — prevents NoSQL injection
- **bcryptjs** — 12-round password hashing
- **JWT** — stateless authentication

---

## ⚙️ ObjectId Safety

All endpoints use `validateObjectId()` before any DB call — this converts invalid ID errors to clean 400 responses **before** Mongoose can throw a CastError.

Never pass manual IDs to MongoDB — all `_id` values are auto-generated by Mongoose.
