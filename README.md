# EduVault – E-Learning Material Repository

EduVault is a full-stack academic resource management platform built on the MERN stack (MongoDB, Express.js, React, and Node.js). Designed with a calm, distraction-free minimalist Bento interface, it enables college students to discover, search, filter, preview, bookmark, and download curated study materials while giving administrators full lifecycle control over uploaded content and student accounts.

---

## Core Capabilities

### Student & Public Experience
- **Landing Overview**: Hero search bar, live repository statistics (total resources, academic subjects, downloads, and registered students), featured study materials, and subject navigation.
- **Explore Materials Library**: Server-side full-text and regex search across titles, subjects, topics, descriptions, and keywords, combined with subject, format, date-range, sorting, and pagination controls.
- **Academic Subjects Directory**: 10 core disciplines (Programming, Data Structures and Algorithms, Database Management Systems, Computer Networks, Mathematics, Artificial Intelligence, Data Science, Web Development, Operating Systems, and Computer Organization) with live material counts.
- **Resource Details & In-Browser Preview**: Detailed metadata view with native in-browser PDF preview, video playback support, honest download-ready states for presentation/document/archive formats, related materials, and download tracking.
- **Student Dashboard & Contributions**: Personalized workspace featuring **Upload Resource** (student submissions enter `pending` status for moderation), **My Submissions** (track `Pending`, `Approved`, and `Rejected` statuses with admin feedback, edit/delete pending items, or revise and resubmit rejected items), persistent bookmarks, recently viewed resources, quick subject shortcuts, and profile information.

### Security & Administration
- **Authentication & Role Protection**: Two strict user roles (`student` and `admin`), `bcrypt` password hashing, `httpOnly` JWT cookie sessions, strict ownership and input validation, and backend-enforced role authorization (`protect` + `requireAdmin`). Public registration always assigns the `student` role.
- **Admin Dashboard & Moderation**: Dedicated console with repository and submission KPIs, **Resource Approvals** (filter by status/search, preview/download pending student submissions, approve to publish or reject with a mandatory reason), direct material uploads (auto-approved), metadata editing, resource deletion, subject category management, and student account status management.
- **Flexible File Storage**: Integrates with Cloudinary when configured and automatically falls back to local disk storage (`server/uploads/`) for local development.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend**: Node.js, Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `multer`, `helmet`, `cors`, `express-rate-limit`
- **Database**: MongoDB Atlas
- **File Storage**: Cloudinary (production) / Local filesystem fallback (development)

---

## Project Architecture

```text
eduvault/
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, ResourceCard, SubjectCard, ProtectedRoute
│   │   ├── context/          # AuthContext (session, bookmarks, recently viewed, toasts)
│   │   ├── layouts/          # MainLayout
│   │   ├── pages/            # Home, Explore, Subjects, ResourceDetails, Auth, Dashboards, Info
│   │   ├── services/         # Axios client and domain API modules
│   │   └── utils/            # Formatters and subject icon mappings
│   └── package.json
├── server/
│   ├── config/               # MongoDB connection and Cloudinary setup
│   ├── controllers/          # Auth, Subject, Resource, Bookmark, and Admin handlers
│   ├── middleware/           # Auth guards, Multer validation, centralized error handler
│   ├── models/               # User, Subject, Resource, Bookmark, DownloadHistory schemas
│   ├── routes/               # REST API route definitions
│   ├── seeds/                # Idempotent database seeder and sample file generator
│   ├── services/             # Storage abstraction (Cloudinary + local fallback)
│   ├── utils/                # Error helpers and sanitization utilities
│   └── server.js
├── .env.example
└── .gitignore
```

---

## Environment Configuration

Configure environment variables in `server/.env` and `client/.env` using `.env.example` as the template.

### Backend (`server/.env`)
| Variable | Description |
| :--- | :--- |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Backend server port (default `5000`) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS & cookies |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB_NAME` | Target database name (default `eduvault`) |
| `JWT_SECRET` | Cryptographic secret used to sign JWT session cookies |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `7d`) |
| `ADMIN_NAME` | Display name for the seeded administrator account |
| `ADMIN_EMAIL` | Email address for the seeded administrator account |
| `ADMIN_PASSWORD` | Password for the seeded administrator account |
| `CLOUDINARY_CLOUD_NAME` | Optional Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Optional Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Optional Cloudinary API secret |

### Frontend (`client/.env`)
| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL (e.g., `http://localhost:5000/api`) |

---

## MongoDB Atlas & Cloudinary Setup

### MongoDB Atlas
1. Provision a cluster in MongoDB Atlas and create a database user with read/write access.
2. Under **Network Access**, whitelist your application server IP addresses (or `0.0.0.0/0` for dynamic cloud deployments on Render).
3. Copy the driver connection string into `MONGODB_URI` inside `server/.env`.

### Cloudinary (Recommended for Production)
1. Retrieve **Cloud Name**, **API Key**, and **API Secret** from your Cloudinary Console.
2. Add them to `server/.env`. When present, uploaded materials are streamed directly to Cloudinary under `eduvault/materials`. When omitted, files are stored locally in `server/uploads/`.

---

## Installation & Execution

### 1. Install Dependencies
From the `server/` directory:
```bash
npm install
```
From the `client/` directory:
```bash
npm install
```

### 2. Initialize Database, Admin Account & Sample Materials
Run the idempotent seed script from `server/`:
```bash
npm run seed
```
This creates or updates the initial administrator account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`, seeds all 10 academic subjects, and generates sample study files and metadata for 17 learning resources.

### 3. Run the Application Locally
Start the backend API from `server/`:
```bash
npm run dev
```
Start the frontend development server from `client/`:
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api/health`

---

## REST API Overview

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Subjects**: `GET /api/subjects`, `GET /api/subjects/:id`
- **Resources**: `GET /api/resources`, `GET /api/resources/featured`, `GET /api/resources/stats`, `GET /api/resources/my-submissions`, `GET /api/resources/:id`, `GET /api/resources/:id/download`, `POST /api/resources`, `PUT /api/resources/:id`, `DELETE /api/resources/:id`
- **Bookmarks**: `GET /api/bookmarks`, `POST /api/bookmarks/:resourceId`, `DELETE /api/bookmarks/:resourceId`
- **Admin**: `GET /api/admin/dashboard`, `GET /api/admin/submissions`, `PATCH /api/admin/submissions/:id/approve`, `PATCH /api/admin/submissions/:id/reject`, `GET /api/admin/resources`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle-status`, `POST /api/admin/subjects`, `PUT /api/admin/subjects/:id`, `DELETE /api/admin/subjects/:id`

---

## Production Deployment Guide

### Backend (Render Web Service)
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**: Set `NODE_ENV=production`, `CLIENT_URL` (your deployed frontend URL), `MONGODB_URI`, `MONGODB_DB_NAME`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and your Cloudinary credentials (`CLOUDINARY_*`) so uploaded files persist across Render restarts.

### Frontend (Vercel or Render Static Site)
- **Root Directory**: `client`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: Set `VITE_API_URL` to your deployed Render API URL (e.g., `https://your-api.onrender.com/api`).
- Configure SPA routing rewrites so all routes fall back to `index.html`.
