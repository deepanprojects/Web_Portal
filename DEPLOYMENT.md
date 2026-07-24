# Tamil Nadu Government Polytechnic Colleges - Student Management Portal
## System Documentation & Deployment Guide

This documentation outlines the system architecture, database schema mapping, authentication flow, and deployment steps for the **Student Management Portal**.

---

## 🏛️ System Architecture

The application is built on **Next.js 16 (App Router)** utilizing a **Repository-Service Pattern** designed to isolate the database implementation from the business and UI layers.

```
┌─────────────────────────────────────────────────────────┐
│                    UI Screens (Pages)                   │
├───────────────────┬───────────────────┬─────────────────┤
│    Admin Views    │   Faculty Views   │  Student Views  │
└─────────┬─────────┴─────────┬─────────┴────────┬────────┘
          │                   │                  │
          ▼                   ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                  Next.js Server Actions                 │
│         (Auth / Student / Exams / Results Actions)      │
└─────────────────────────────┬───────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                   Repositories Layer                    │
│    (Defines database interfaces & queries; easily)      │
│    (switchable between mock JSON and SQL Prisma drivers)│
└─────────────────────────────┬───────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                     Data Persistence                    │
│        (Initial: data.json / Production: PostgreSQL)    │
└─────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema & SQL Migration Guide

The local database configuration currently stores tables inside `src/lib/db/data.json`. The keys map directly to relational models compatible with standard PostgreSQL migration.

### Prisma Schema Example for PostgreSQL Transition
If you want to migrate to a PostgreSQL database, you can run `npm install prisma @prisma/client` and define the following schema in `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  admin
  faculty
  student
}

enum AttendanceStatus {
  present
  absent
  late
}

enum FileCategory {
  note
  lab_manual
}

model User {
  id           String   @id @default(uuid())
  username     String   @unique
  passwordHash String
  role         Role
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Student {
  id              String   @id // matches User.id
  registerNumber  String   @unique
  rollNumber      String   @unique
  name            String
  department      String
  semester        Int
  section         String
  dob             String
  aadhaar         String   @unique
  mobile          String
  parentMobile    String
  address         String
  community       String
  isFirstGraduate Boolean
  emisNumber      String   @unique
  photoUrl        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Faculty {
  id          String   @id // matches User.id
  facultyCode String   @unique
  name        String
  department  String
  email       String
  mobile      String
  designation String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Attendance {
  id           String           @id @default(uuid())
  studentId    String
  date         String
  type         String           // 'daily' or 'period'
  periodNumber Int?
  subjectCode  String?
  status       AttendanceStatus
  markedById   String
  createdAt    DateTime         @default(now())
}
```

---

## 🔐 Authentication & Session Security Flow

1. **User Sign In**:
   - The user inputs credentials on `/login`.
   - The login form triggers a Server Action (`loginAction`).
   - The action hashes the input password with **SHA-256** and compares it to the record in the database.
2. **JWT Session Generation**:
   - Upon successful credentials verification, a payload containing `{ id, username, role }` is signed using a secret key to produce a cookie-token (`portal_session`) signed via `jose`.
   - The cookie is marked `httpOnly`, `sameSite: lax`, and `secure` in production.
3. **Route Guarding**:
   - The Edge-compatible `src/proxy.ts` request interceptor checks every route request.
   - If the cookie is absent/invalid, the user is redirected to `/login`.
   - If the user role does not match the page directory path (e.g. role `student` trying to open `/admin/*`), the proxy redirects them to their appropriate dashboard home automatically.

---

## 🚀 Local Run Guide

1. **Install Node.js packages**:
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Start the development server**:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

### Pre-Seeded Accounts (Testing)
- **Student**: Register Number `22101001` / Password `student123`
- **Faculty**: Faculty Code `F001` / Password `faculty123`
- **Admin**: Username `admin` / Password `admin123`

---

## 🌐 Production Deployment Steps (Vercel)

The portal is configured to compile out-of-the-box on Vercel without adjustments.

1. **Push code to GitHub/GitLab/Bitbucket**.
2. **Log into Vercel** and select **Add New Project**.
3. **Configure Environment Variables**:
   Add the following environment variable to Vercel configuration console:
   - `JWT_SECRET`: (Provide a secure alphanumeric key for session signing, e.g. `gpc-tamilnadu-highsecurity-session-key-2026`)
4. **Deploy**:
   Vercel will detect Next.js automatically and build the project.
