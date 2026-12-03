# EduVault – E-Learning Material Repository
## Complete Project Audit & University Report Information Document

---

## 1. Project Overview

| Attribute | Details |
| :--- | :--- |
| **Project Name** | EduVault – E-Learning Material Repository |
| **University** | GLA University, Mathura |
| **Course** | BCA (Data Science) |
| **Academic Year** | III |
| **Semester** | V |
| **Project Group** | 127 |
| **Section** | A9 |
| **Application Type** | Full-Stack Web Application (MERN Stack) |
| **User Roles** | Exactly 2 roles: `student` and `admin` (no teacher role or teacher registration) |
| **Project Status** | Deployed and live in production: Frontend on Vercel (`https://edu-vault-rouge-ten.vercel.app/`), Backend API on Render (`https://eduvault-ji6n.onrender.com`), Database on MongoDB Atlas, and Cloud Media Storage on Cloudinary |

---

## 2. Problem Statement

College students frequently rely on scattered messaging groups, unorganized cloud folders, and fragmented links to find lecture notes, presentation slides, and exam preparation material. This leads to lost files, outdated study content, lack of subject-wise categorization, and zero quality control over peer-shared resources. Meanwhile, faculty or student coordinators lack a moderated workflow to review student-contributed notes before publishing them to an entire cohort.

**EduVault** solves this by providing a centralized, distraction-free academic repository where students can search, filter, preview, bookmark, and download verified materials, contribute their own resources into a moderation queue, and allow administrators to review, approve, or reject submissions with feedback.

---

## 3. Objectives

1. Build a centralized, subject-organized repository for academic learning materials (`PDF`, `PPT/PPTX`, `DOC/DOCX`, `XLS/XLSX`, `TXT`, `ZIP`, `MP4`, and academic categories such as `Notes`, `Presentation`, `Assignment`, `E-book`, and `Reference Material`).
2. Implement fast server-side keyword search combined with multi-criteria filtering (subject, resource type, upload date range, sorting, and pagination).
3. Provide secure, role-separated authentication (`student` and `admin`) using `bcryptjs` password hashing and `httpOnly` JWT cookies.
4. Enable students to upload learning materials safely with mandatory `pending` status enforcement and track submission outcomes (`Pending`, `Approved`, `Rejected`) in a dedicated **My Submissions** workspace.
5. Empower administrators with a **Resource Approvals** moderation workflow (approve to publish, or reject with mandatory feedback), direct publishing, resource CRUD, subject management, and student access control.
6. Deliver a calm, academic Bento-grid user interface tailored for long study sessions.

---

## 4. Scope of the Project

### Included in Current Scope
- Public landing page with live database statistics, featured materials, and subject overview.
- Explore Materials library with combined backend filtering, sorting, and pagination.
- 10 seeded Computer Science & Mathematics subject categories with live published resource counts.
- Resource Details page with inline PDF preview, HTML5 `<video>` playback for valid MP4 streams, honest download fallback for non-browser-renderable formats (`PPT`, `DOC`, `XLS`, `ZIP`), and related resources.
- Student authentication, persistent MongoDB-backed bookmarks, browser-stored recently viewed history, student resource upload, submission status tracking, editing/deleting pending items, and editing/resubmitting rejected items.
- Admin console with overview KPIs, Resource Approvals moderation queue, direct uploads, resource edit/delete, subject category management, and student account activation/suspension.
- Dual-mode file storage: Cloudinary cloud storage (`eduvault/materials`) when configured, with automatic fallback to local disk (`server/uploads/`).
- Production cloud deployment on Vercel (React + Vite SPA with `client/vercel.json` rewrites) and Render (Node/Express Web Service via `render.yaml` with `trust proxy` and cross-origin cookie + `Bearer` token auth).

### Outside Current Scope (Not Implemented)
- Teacher/faculty third role.
- Student profile editing or password reset / email recovery.
- Ratings, comments, or peer reviews on resources.
- Automated email or real-time push notifications.

---

## 5. Existing System

In conventional academic file sharing (WhatsApp/Telegram groups, shared Google Drive folders, or static college portals):
- Files are buried under chat history without topic tags or format filters.
- Any participant can upload unverified or duplicate files with no editorial review.
- There is no structured separation between pending student drafts and approved study references.
- Students cannot bookmark materials across devices or preview PDFs in a single unified study interface.

---

## 6. Proposed System

EduVault replaces ad-hoc sharing with a structured MERN web application featuring:
- **Curated Public Library**: Only resources with `status: 'approved'` and `isPublished: true` appear in public search, subject counts, featured sections, and bookmarks.
- **Controlled Student Contribution Pipeline**: Authenticated students upload resources via a validated form; the backend forces initial `status = 'pending'` and `isPublished = false`.
- **Admin Moderation Gate**: Administrators review pending files (preview/download), then either approve (publishing immediately) or reject with a mandatory explanation visible to the submitting student, who can revise and resubmit.
- **Persistent Study Workspace**: Students save bookmarks in MongoDB and resume recently viewed topics from their dashboard.

---

## 7. Functional Requirements

1. **FR-1 (Authentication)**: Register student accounts (role forced to `student`), log in (`student` or `admin`), persist sessions via `httpOnly` JWT cookies, and log out.
2. **FR-2 (Public Discovery)**: Search resources by title, description, topic, tags, or subject name; filter simultaneously by subject, type, date range (`7d`, `30d`, `90d`), and sort order (`newest`, `oldest`, `popular`) with pagination.
3. **FR-3 (Resource Viewing & Download)**: Display resource metadata, render inline PDF previews (`<iframe>`) or `<video>` where supported, show download fallback otherwise, and increment `downloadCount` on public downloads.
4. **FR-4 (Student Bookmarks)**: Logged-in users can bookmark/unbookmark approved resources and manage them in their Student Dashboard.
5. **FR-5 (Student Upload & Resubmission)**: Students can upload files up to 50 MB, view their submission statuses (`Pending`, `Approved`, `Rejected`), edit/delete their own `pending` submissions, read admin rejection reasons, and edit/resubmit `rejected` submissions back to `pending`.
6. **FR-6 (Admin Moderation & Management)**: Admins can view submission queues filtered by status/search, approve or reject (with mandatory reason) student submissions, upload resources directly as `approved`, edit/delete any resource, manage subjects, and suspend/activate student accounts.

---

## 8. Non-Functional Requirements

- **Security**: `bcryptjs` (12 salt rounds), `httpOnly` JWT cookies, `helmet` HTTP headers, rate limiting on auth routes (50 requests / 15 min window), server-side ownership checks, and `requireAdmin` middleware.
- **Reliability & Data Integrity**: Mongoose schema validation, duplicate title/subject prevention per user (`409 Conflict`), centralized Express error handling, and automatic file cleanup on delete/replace.
- **Usability & Accessibility**: Calm academic color palette (`#F7F8FC` canvas, `#FFFFFF` cards, `#6C63B5` lavender, `#26334A` deep navy), Inter typography, loading skeletons, empty states, confirmation modals, and toast feedback.
- **Maintainability**: Modular MVC-style backend (`models`, `controllers`, `routes`, `middleware`, `services`) and component/service separation on the frontend.

---

## 9. Hardware and Software Requirements

### Development & Execution Environment (Verified)
- **Operating System**: Windows (verified on Windows 10/11 environment)
- **Runtime**: Node.js `v26.13.0`, npm `11.20.0`
- **Database Service**: MongoDB Atlas (cloud-hosted MongoDB replica set)
- **Media Storage**: Cloudinary (or local filesystem `server/uploads/` fallback)
- **Browser**: Modern ES6-capable browser (Chrome, Edge, Firefox)

### Recommended Minimum Hardware
- **Processor**: Dual-core CPU (Intel i3 / AMD Ryzen 3 or higher)
- **RAM**: 4 GB minimum (8 GB recommended for concurrent Vite + Node dev servers)
- **Storage**: 500 MB free disk space for dependencies, build artifacts, and local upload cache
- **Network**: Broadband internet connection for MongoDB Atlas and Cloudinary API access

---

## 10. Technology Stack

*(Verified directly from `client/package.json`, `server/package.json`, and `server/` configuration files)*

| Component | Technology | Version / Details | Actual Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React.js (`react`, `react-dom`) | `^18.3.1` | Component-based SPA UI for public pages, student workspace, and admin console |
| **Build Tool** | Vite (`vite`, `@vitejs/plugin-react`) | `^6.0.11` / `^4.3.4` | Fast dev server (`:5173`), `/api` & `/uploads` dev proxy, and production bundle (`dist/`) |
| **Routing** | React Router DOM (`react-router-dom`) | `^6.28.2` | Client-side routing and `ProtectedRoute` guards |
| **HTTP Client** | Axios (`axios`) | `^1.7.9` | Cookie-enabled (`withCredentials: true`) REST API requests and upload progress tracking |
| **Styling & Icons** | Tailwind CSS, PostCSS, Autoprefixer, Lucide React | `^3.4.17` / `^0.475.0` | Utility-first Bento styling with custom theme tokens and crisp academic icons |
| **Backend Runtime & Framework** | Node.js + Express.js (`express`) | Node `v26.13.0` / Express `^4.21.2` | ESM RESTful API server (`:5000`) |
| **Database & ODM** | MongoDB Atlas + Mongoose (`mongoose`) | `^8.9.5` | Persistent document storage, schema validation, indexing, and aggregations |
| **Authentication** | `jsonwebtoken`, `bcryptjs`, `cookie-parser` | `^9.0.2`, `^2.4.3`, `^1.4.7` | Password hashing, JWT signing/verification, and `httpOnly` cookie session parsing |
| **File Upload & Storage** | `multer`, `cloudinary` | `^1.4.5-lts.1`, `^2.5.1` | Multipart form parsing, extension/size filtering (50 MB), and Cloudinary upload with local disk fallback |
| **Security Middleware** | `helmet`, `cors`, `express-rate-limit`, `dotenv` | `^8.0.0`, `^2.8.5`, `^7.5.0`, `^16.4.7` | Security headers, origin allowlist CORS with credentials, auth rate limiting, and env config |

---

## 11. System Architecture

### Architectural Overview
EduVault follows a **decoupled Client-Server REST architecture**:
1. **Presentation Layer (`client/src/`)**: React SPA organized into `pages/`, `components/`, `layouts/`, `context/` (`AuthContext`), `services/` (Axios API modules), and `utils/`.
2. **API & Business Logic Layer (`server/`)**: Express application structured into `routes/` -> `middleware/` (`authMiddleware`, `uploadMiddleware`) -> `controllers/` -> `services/` (`storageService`) -> `models/`.
3. **Persistence & Media Layer**: MongoDB Atlas stores structured documents (`users`, `subjects`, `resources`, `bookmarks`, `downloadhistories`); Cloudinary (or `server/uploads/` locally) stores binary files referenced via `fileUrl` and `publicId`.

### System Architecture Diagram
```mermaid
flowchart LR
    U["Browser (Student / Admin)"] -->|HTTP / React SPA :5173| FE["React + Vite Frontend"]
    FE -->|Axios REST + httpOnly Cookie| API["Express.js REST API :5000"]
    API -->|Auth & RBAC| MW["JWT + Role Middleware"]
    API -->|Multer Memory Buffer| ST["Storage Service"]
    ST -->|Primary when configured| CLD["Cloudinary Cloud Storage"]
    ST -->|Dev Fallback| LOC["Local server/uploads/"]
    API -->|Mongoose ODM| DB[("MongoDB Atlas (eduvault)")]
```

### Use Case Summary
- **Guest / Unauthenticated User**: View Home, Explore approved materials, filter/search, view Subjects, view approved Resource Details, download approved materials, register as Student, log in.
- **Student**: All Guest actions + Bookmark/unbookmark approved resources, view Student Dashboard (bookmarks, recently viewed, recent additions), Upload Resource (`pending`), view My Submissions (`Pending`/`Approved`/`Rejected` + rejection reason), Edit/Delete own `pending` submissions, Edit & Resubmit `rejected` submissions.
- **Admin**: Log in, view Admin Dashboard KPIs, review pending submissions in Resource Approvals (preview, download, approve, reject with mandatory reason), upload materials directly (`approved`), edit/delete any resource, create/edit/delete subjects, view and suspend/activate student accounts.

### DFD Level 0 (Context Diagram)
```mermaid
flowchart LR
    STU["Student"] -->|Search, View, Upload, Bookmark| SYS["EduVault System"]
    SYS -->|Approved Materials, Status, Bookmarks| STU
    ADM["Administrator"] -->|Approve, Reject, Upload, Manage| SYS
    SYS -->|Pending Queue, Metrics, User List| ADM
```

### DFD Level 1 (Core Data Flows)
```mermaid
flowchart TD
    S["Student"] -->|1. Credentials| AUTH["Auth Process (/api/auth)"]
    AUTH -->|JWT Cookie| S
    S -->|2. File + Metadata| SUB["Submission Process (POST /api/resources)"]
    SUB -->|Store Binary| STOR["Cloudinary / Local Uploads"]
    SUB -->|Save status='pending'| RDB[("Resources Collection")]
    A["Admin"] -->|3. Review Request| MOD["Moderation Process (/api/admin/submissions)"]
    RDB -->|Pending Items| MOD
    MOD -->|Approve / Reject + Reason| RDB
    S -->|4. Search / Filter| PUB["Discovery Process (GET /api/resources)"]
    RDB -->|Only status='approved' & isPublished=true| PUB
    PUB -->|Results & Download| S
```

### Student Resource Submission & Admin Approval Workflow
```mermaid
flowchart TD
    Start["Student opens Upload Resource"] --> Form["Fill Title, Subject, Topic, Type, Description, Tags + Select File"]
    Form --> Validate["Client & Multer Validation (Ext + <= 50 MB)"]
    Validate -->|Invalid| Err["Show 400 Error Message"]
    Validate -->|Valid| Store["Upload File to Cloudinary / Local Disk"]
    Store --> SavePending["Save Resource: status='pending', isPublished=false"]
    SavePending --> MySub["Visible only in Student 'My Submissions' & Admin 'Resource Approvals'"]
    MySub --> AdminReview{"Admin Reviews Submission"}
    AdminReview -->|Approve| Approved["status='approved', isPublished=true, reviewedBy, reviewedAt"]
    Approved --> Public["Published in Explore Library, Search & Subjects"]
    AdminReview -->|Reject + Mandatory Reason| Rejected["status='rejected', isPublished=false, rejectionReason saved"]
    Rejected --> Feedback["Student views Rejection Reason in My Submissions"]
    Feedback --> Resubmit["Student clicks 'Edit & Resubmit' -> status resets to 'pending'"]
    Resubmit --> AdminReview
```

---

## 12. Database Design

*(Verified directly from `server/models/*.js`)*

### 1. `users` (`server/models/User.js`)
- **Purpose**: Stores registered students and the seeded administrator account.
- **Fields**:
  - `_id`: `ObjectId` (auto)
  - `name`: `String`, required, trimmed, `minlength: 2`, `maxlength: 80`
  - `email`: `String`, required, unique, lowercase, trimmed, regex email validation
  - `passwordHash`: `String`, required, `select: false` (excluded by default from queries)
  - `role`: `String`, enum `['student', 'admin']`, default `'student'`
  - `isActive`: `Boolean`, default `true`
  - `createdAt`, `updatedAt`: `Date` (`timestamps: true`)
- **Indexes**: `{ email: 1 }` (unique), `{ role: 1, createdAt: -1 }`

### 2. `subjects` (`server/models/Subject.js`)
- **Purpose**: Stores the academic subject categories (10 seeded by default).
- **Fields**:
  - `_id`: `ObjectId` (auto)
  - `name`: `String`, required, unique, trimmed
  - `slug`: `String`, required, unique, lowercase, trimmed
  - `description`: `String`, required, trimmed, `maxlength: 300`
  - `icon`: `String`, default `'BookOpen'`, trimmed
  - `createdAt`: `Date`, default `Date.now`

### 3. `resources` (`server/models/Resource.js`)
- **Purpose**: Stores metadata, storage references, moderation state, and download metrics for both admin-uploaded and student-submitted materials.
- **Fields**:
  - `_id`: `ObjectId` (auto)
  - `title`: `String`, required, trimmed, `minlength: 3`, `maxlength: 160`
  - `description`: `String`, required, trimmed, `maxlength: 2000`
  - `subject`: `ObjectId` (ref `'Subject'`), required, indexed
  - `topic`: `String`, required, trimmed, `maxlength: 100`
  - `resourceType`: `String`, required, indexed, enum `['PDF', 'PPT', 'DOC', 'XLS', 'TXT', 'ZIP', 'Video', 'Notes', 'Presentation', 'Assignment', 'E-book', 'Reference Material']`
  - `fileUrl`: `String`, required, trimmed
  - `publicId`: `String`, default `''`, trimmed
  - `storageProvider`: `String`, enum `['local', 'cloudinary', 'external']`, default `'local'`
  - `fileName`: `String`, required, trimmed
  - `fileSize`: `Number`, default `0`, `min: 0`
  - `mimeType`: `String`, default `'application/octet-stream'`, trimmed
  - `tags`: `[String]`, default `[]`
  - `uploadedBy`: `ObjectId` (ref `'User'`), required, indexed
  - `status`: `String`, enum `['pending', 'approved', 'rejected']`, default `'pending'`, indexed
  - `rejectionReason`: `String`, default `''`, trimmed, `maxlength: 500`
  - `rejectionHistory`: `Array<{ reason: String, reviewedBy: ObjectId (ref 'User'), reviewedAt: Date }>`, default `[]`
  - `reviewedBy`: `ObjectId` (ref `'User'`), default `null`
  - `reviewedAt`: `Date`, default `null`
  - `downloadCount`: `Number`, default `0`, `min: 0`
  - `isPublished`: `Boolean`, default `false`, indexed
  - `createdAt`, `updatedAt`: `Date` (`timestamps: true`)
- **Indexes**:
  - Text index on `{ title: 'text', description: 'text', topic: 'text', tags: 'text' }`
  - Compound indexes: `{ status: 1, isPublished: 1, subject: 1, resourceType: 1, createdAt: -1 }`, `{ status: 1, isPublished: 1, downloadCount: -1 }`, `{ uploadedBy: 1, status: 1, createdAt: -1 }`

### 4. `bookmarks` (`server/models/Bookmark.js`)
- **Purpose**: Persists student-saved approved learning resources.
- **Fields**:
  - `_id`: `ObjectId` (auto)
  - `user`: `ObjectId` (ref `'User'`), required, indexed
  - `resource`: `ObjectId` (ref `'Resource'`), required
  - `createdAt`: `Date`, default `Date.now`
- **Indexes**: Unique compound index `{ user: 1, resource: 1 }`

### 5. `downloadhistories` (`server/models/DownloadHistory.js`)
- **Purpose**: Logs authenticated user download events for approved resources.
- **Fields**:
  - `_id`: `ObjectId` (auto)
  - `user`: `ObjectId` (ref `'User'`), required, indexed
  - `resource`: `ObjectId` (ref `'Resource'`), required
  - `downloadedAt`: `Date`, default `Date.now`
- **Indexes**: `{ user: 1, downloadedAt: -1 }`

### Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    USER ||--o{ RESOURCE : "uploads (uploadedBy)"
    USER ||--o{ RESOURCE : "reviews (reviewedBy)"
    SUBJECT ||--o{ RESOURCE : "categorizes"
    USER ||--o{ BOOKMARK : "saves"
    RESOURCE ||--o{ BOOKMARK : "bookmarked in"
    USER ||--o{ DOWNLOADHISTORY : "downloads"
    RESOURCE ||--o{ DOWNLOADHISTORY : "recorded in"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
        boolean isActive
        date createdAt
    }
    SUBJECT {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string icon
    }
    RESOURCE {
        ObjectId _id PK
        string title
        string description
        ObjectId subject FK
        string topic
        string resourceType
        string fileUrl
        string storageProvider
        string fileName
        number fileSize
        ObjectId uploadedBy FK
        string status
        string rejectionReason
        ObjectId reviewedBy FK
        date reviewedAt
        number downloadCount
        boolean isPublished
    }
    BOOKMARK {
        ObjectId _id PK
        ObjectId user FK
        ObjectId resource FK
        date createdAt
    }
    DOWNLOADHISTORY {
        ObjectId _id PK
        ObjectId user FK
        ObjectId resource FK
        date downloadedAt
    }
```

---

## 13. Module Description

1. **Authentication & Session Module (`authController.js`, `authMiddleware.js`, `AuthContext.jsx`)**: Handles registration, login, logout, `GET /api/auth/me` session rehydration, `bcryptjs` hashing, `httpOnly` cookie tokens, and `ProtectedRoute` guards.
2. **Resource Discovery & Details Module (`resourceController.js`, `ExplorePage.jsx`, `ResourceDetailsPage.jsx`)**: Serves paginated approved resources with combined search + filters, inline PDF/video preview, download tracking, and related materials.
3. **Subject Directory Module (`subjectController.js`, `SubjectsPage.jsx`, `SubjectCard.jsx`)**: Displays academic categories with live approved material counts and deep-links into `/explore?subject=<slug>`.
4. **Student Contribution & Tracking Module (`StudentDashboardPage.jsx`, `UploadResourceForm.jsx`, `resourceController.js`)**: Provides **Upload Resource** and **My Submissions** workflows with status pills, rejection reason display, pending edit/delete, and rejected edit & resubmit.
5. **Bookmarks & Study Activity Module (`bookmarkController.js`, `AuthContext.jsx`)**: Persists student bookmarks in MongoDB and tracks recently viewed resources in browser `localStorage`.
6. **Admin Console & Moderation Module (`adminController.js`, `AdminDashboardPage.jsx`)**: Provides overview KPIs, **Resource Approvals** (approve / reject with mandatory reason), direct resource publishing, resource edit/delete, subject CRUD, and user access management.
7. **Storage & Seeding Module (`storageService.js`, `uploadMiddleware.js`, `seed.js`, `sampleFileGenerator.js`)**: Validates uploads via Multer, routes files to Cloudinary or local disk, cleans up obsolete files, and seeds initial subjects, admin, demo student, and 17 sample resources.

---

## 14. Detailed Working of the Application

- **Startup & Migration**: `server.js` loads `.env`, connects to MongoDB Atlas via `connectDB()`, runs a startup migration updating any legacy resources without `status` to `{ status: 'approved', isPublished: true }`, registers security/CORS/static `/uploads` middleware, mounts `/api/*` routes, and listens on port `5000`.
- **Client Bootstrap**: `AuthProvider` calls `GET /api/auth/me` on mount to restore an authenticated user session from the `httpOnly` cookie (`eduvault_token`) and loads bookmarks via `GET /api/bookmarks`.
- **Public Filtering**: `ExplorePage` syncs search and filter controls (`q`, `subject`, `type`, `dateRange`, `sort`, `page`) with URL search params and queries `GET /api/resources`, which filters strictly on `{ status: 'approved', isPublished: true }`.

---

## 15. Student Workflow

1. Student registers at `/register` (backend forces `role: 'student'`) or logs in at `/login`.
2. Student browses `/explore` or `/subjects`, views details at `/resources/:id`, previews PDFs inline, downloads files, and bookmarks approved resources.
3. Student clicks **Upload Resource** in the Navbar or Student Dashboard (`/dashboard?tab=upload`), fills out Title, Subject, Topic, Resource Type, Description, Tags, and selects a file (max 50 MB).
4. Backend stores the file, forces `status: 'pending'` and `isPublished: false`, and associates `uploadedBy` with `req.user._id`.
5. Student opens **My Submissions** (`/dashboard?tab=submissions`) to monitor status:
   - **Pending**: Can **View**, **Edit**, or **Delete**.
   - **Approved**: Appears in public library; student can **View** (cannot edit/delete).
   - **Rejected**: Displays **Rejection Reason** from admin; student can **View** or **Edit & Resubmit** (which resets `status` to `pending` and clears `rejectionReason`).

---

## 16. Admin Workflow

1. Admin logs in at `/login` using credentials seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.
2. Redirected to `/admin` (**Admin Console**), viewing repository KPIs (`Published Resources`, `Pending Approvals`, `Registered Students`, `Total Downloads`).
3. Opens **Resource Approvals** tab, filters by `Pending`, `Approved`, `Rejected`, or `All`, and searches by title or student name/email.
4. Previews or downloads the submitted file, then:
   - Clicks **Approve** → confirms in modal → resource becomes `approved`, `isPublished: true`, recording `reviewedBy` and `reviewedAt`.
   - Clicks **Reject** → enters mandatory rejection reason (min 5 chars) in modal → resource becomes `rejected`, `isPublished: false`, appending reason to `rejectionHistory`.
5. Admin can also directly upload materials (published immediately as `approved`), edit/delete any resource under **Manage Resources**, manage categories under **Manage Subjects**, and activate/suspend student accounts under **Registered Users**.

---

## 17. Resource Upload and Approval Workflow (Technical Reference)

1. **Form Fields Collected**: `title`, `description`, `subject` (ObjectId), `topic`, `resourceType`, `tags` (comma-separated), and `file` (`multipart/form-data`).
2. **Accepted File Extensions**: `.pdf`, `.ppt`, `.pptx`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.txt`, `.zip`, `.mp4`.
3. **File Size Limit**: `50 MB` (`50 * 1024 * 1024` bytes) enforced in both `UploadResourceForm.jsx` and `uploadMiddleware.js` (`MulterError: LIMIT_FILE_SIZE` -> HTTP `400`).
4. **Validation**: Frontend checks fields + regex extension + size; backend re-validates extension (`fileFilter`), file size (`limits`), field lengths, subject existence, and duplicate `(uploadedBy, subject, title)` across `pending`/`approved` submissions (`409 Conflict`).
5. **File Storage**: `saveMaterialFile` uploads to Cloudinary (`folder: 'eduvault/materials'`, `resource_type: 'video'` for `.mp4` or `'raw'` otherwise) when Cloudinary env vars are set; otherwise writes to `server/uploads/` with a sanitized timestamped filename.
6. **Public Isolation**: Public endpoints (`getResources`, `getFeaturedResources`, `getPublicStats`, `getSubjects`, `getSubjectById`, `addBookmark`, `getBookmarks`) filter exclusively on `status: 'approved'` and `isPublished: true`. Private `getResourceById` / `downloadResource` check `canAccessPrivateResource` (only owning student or admin).
7. **Tamper Protection**: `createResource` ignores any `status`, `isPublished`, `reviewedBy`, or `reviewedAt` sent by a student; `updateResource` verifies ownership (`403` otherwise) and blocks student edits once `status === 'approved'` (`403`); `approveSubmission`/`rejectSubmission` require `protect` + `requireAdmin` (`403` for students).

---

## 18. API and Backend Routes

*(Verified directly from `server/server.js` and `server/routes/*.js`)*

| Route / Endpoint | HTTP Method | Purpose | Access Permission |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | API service metadata & frontend URL | Public |
| `/api/health` | `GET` | Health check status | Public |
| `/api/auth/register` | `POST` | Register new student (rate-limited) | Public |
| `/api/auth/login` | `POST` | Authenticate user & set JWT cookie (rate-limited) | Public |
| `/api/auth/logout` | `POST` | Clear JWT auth cookie | Public |
| `/api/auth/me` | `GET` | Fetch current authenticated user | Authenticated (`protect`) |
| `/api/subjects` | `GET` | List all subjects with approved resource counts | Public |
| `/api/subjects/:id` | `GET` | Get single subject by ID or slug | Public |
| `/api/resources` | `GET` | Search, filter, sort & paginate approved resources | Public |
| `/api/resources/featured` | `GET` | Top 6 popular/recent approved resources | Public |
| `/api/resources/stats` | `GET` | Live counts (resources, subjects, students, downloads) | Public |
| `/api/resources/my-submissions` | `GET` | List current user's submissions & status counts | Authenticated (`protect`) |
| `/api/resources/:id` | `GET` | Resource details (approved = public; private = owner/admin) | Optional Auth (`optionalAuth`) |
| `/api/resources/:id/download` | `GET` | Download file (approved = public; private = owner/admin) | Optional Auth (`optionalAuth`) |
| `/api/resources` | `POST` | Upload resource (student = `pending`; admin = `approved`) | Authenticated (`protect`) |
| `/api/resources/:id` | `PUT` | Edit resource (student = own `pending`/`rejected`; admin = any) | Authenticated (`protect`) |
| `/api/resources/:id` | `DELETE` | Delete resource (student = own `pending`; admin = any) | Authenticated (`protect`) |
| `/api/bookmarks` | `GET` | List logged-in user's approved bookmarks | Authenticated (`protect`) |
| `/api/bookmarks/:resourceId` | `POST` | Bookmark an approved resource | Authenticated (`protect`) |
| `/api/bookmarks/:resourceId` | `DELETE` | Remove a bookmark | Authenticated (`protect`) |
| `/api/admin/dashboard` | `GET` | Admin KPIs, submission counts, recent uploads | Admin (`protect`, `requireAdmin`) |
| `/api/admin/submissions` | `GET` | List/filter/search student submissions | Admin (`protect`, `requireAdmin`) |
| `/api/admin/submissions/:id/approve` | `PATCH` | Approve and publish student submission | Admin (`protect`, `requireAdmin`) |
| `/api/admin/submissions/:id/reject` | `PATCH` | Reject submission with mandatory reason | Admin (`protect`, `requireAdmin`) |
| `/api/admin/resources` | `GET` | List all resources across statuses with filters | Admin (`protect`, `requireAdmin`) |
| `/api/admin/users` | `GET` | List/search registered users | Admin (`protect`, `requireAdmin`) |
| `/api/admin/users/:id/toggle-status` | `PATCH` | Suspend or activate student account | Admin (`protect`, `requireAdmin`) |
| `/api/admin/subjects` | `POST` | Create new subject category | Admin (`protect`, `requireAdmin`) |
| `/api/admin/subjects/:id` | `PUT` | Update subject category | Admin (`protect`, `requireAdmin`) |
| `/api/admin/subjects/:id` | `DELETE` | Delete subject if unused by resources | Admin (`protect`, `requireAdmin`) |

---

## 19. Testing and Results

*(Only tests actually executed in this environment are marked Passed. Automated browser UI tests could not attach to Chrome because `DevToolsActivePort` remote debugging was not active and are therefore marked **Not Tested / Not Verified**.)*

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Database Seeding | Run `npm run seed` against MongoDB Atlas | Admin, demo student, 10 subjects, and 17 approved resources created/updated | Connected to Atlas (`eduvault`), seeded 10 subjects & 17 resources (`exit 0`) | **Passed** |
| **TC-02** | Frontend Build | Run `npm run build` in `client/` | Vite compiles React & Tailwind bundle without errors | Built `dist/index.html` + CSS (`29.82 kB`) + JS (`366.70 kB`) in `5.22s` (`exit 0`) | **Passed** |
| **TC-03** | Student Registration & Validation | Register invalid email/short password; then register valid student attempting `role: 'admin'` | `400` on invalid input; `201` with `role: 'student'` enforced | Returned `400` on invalid; `201` with `user.role === 'student'` | **Passed** |
| **TC-04** | Auth Persistence & Logout | Call `GET /api/auth/me` with cookie, then `POST /api/auth/logout` and retry `/me` | `/me` returns user before logout and `401` after logout | Verified `200` before logout and `401` after logout | **Passed** |
| **TC-05** | Admin Login & Dashboard | Log in with seeded admin credentials and request `/api/admin/dashboard` | `200` with `role: 'admin'` and live stats (`>= 15` resources) | Returned `200`, `user.role === 'admin'`, live stats | **Passed** |
| **TC-06** | Unauthorized Admin Access | Student requests `/api/admin/dashboard`, `/api/admin/submissions`, `/approve` | `403 Forbidden` on all admin endpoints | Returned `403` on all attempted admin endpoints | **Passed** |
| **TC-07** | Student Upload & Pending Force | Student uploads valid file while passing `status: 'approved', isPublished: 'true'` | `201` created with `status: 'pending'` and `isPublished: false` | Returned `201` with `status === 'pending'` and `isPublished === false` | **Passed** |
| **TC-08** | Pending Privacy Isolation | Anonymous user searches public `/api/resources` for pending title; Student B requests Student A's submission | Public search returns `0` results; Student B gets `404` view, `403` edit/delete | Verified `0` public results, `404` on Student B read, `403` on Student B edit/delete | **Passed** |
| **TC-09** | Student Pending Edit & Delete | Student A edits own pending submission, then deletes it | `200` on edit (stays `pending`) and `200` on delete | Verified `200` edit (`status === 'pending'`) and `200` delete | **Passed** |
| **TC-10** | Invalid & Oversized File Upload | Student uploads `.exe` file and a `51 MB` `.pdf` file | `400 Bad Request` on both | Both returned `400` | **Passed** |
| **TC-11** | Admin Approval & Public Publish | Admin lists pending submissions and approves one; anonymous user searches & downloads it | Status becomes `approved`, `isPublished: true`, searchable and downloadable (`200`) | Approved (`200`), appeared in `/api/resources`, downloaded (`200`); student edit blocked (`403`) | **Passed** |
| **TC-12** | Admin Rejection & Mandatory Reason | Admin rejects with empty reason (`""`), then with valid reason | `400` on empty reason; `200` on valid reason; hidden publicly; visible in `my-submissions` | Empty reason returned `400`; valid reason saved; `0` public matches; visible to student | **Passed** |
| **TC-13** | Rejected Edit & Resubmit | Student edits rejected resource | Status resets to `pending` and `rejectionReason` clears to `""` | Returned `200`, `status === 'pending'`, `rejectionReason === ''` | **Passed** |
| **TC-14** | Public Search & Combined Filters | Query `GET /api/resources?q=Sorting&subject=data-structures-and-algorithms&type=PPT` | Returns matching `Sorting Algorithms` PPT resource | Verified `200` with `Sorting Algorithms` in results | **Passed** |
| **TC-15** | Bookmarks CRUD | Student adds, lists, and deletes bookmark for an approved resource | `201` add, `200` list (`length: 1`), `200` delete | Verified `201`, `200` (`length: 1`), `200` | **Passed** |
| **TC-16** | Live Browser UI & Responsiveness | Interactive inspection of React UI across desktop/tablet/mobile in Chrome | Clean layout, zero console errors, responsive navigation | Could not attach Chrome (`DevToolsActivePort` missing) | **Not Tested** |
| **TC-17** | Cloud Deployment (Render/Vercel) | Verify live production health, MongoDB Atlas stats, CORS, Vercel SPA routing, JS API target, and PDF delivery | `200 OK` across Render API, Vercel SPA routes, CORS header, and PDF preview | Render `/api/health` (`200`), `/api/resources/stats` (`200`, `18` resources, `10` subjects), `access-control-allow-origin: https://edu-vault-rouge-ten.vercel.app`, Vercel `/` & `/explore` (`200`), bundle targets `eduvault-ji6n.onrender.com`, Render PDF (`200`, `x-frame-options: null`) | **Passed** |

---

## 20. Task Completion Matrix

| No. | Module / Task | Expected Functionality | Actual Implementation | Status | Evidence / File Location |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Project setup | Monorepo `client/` + `server/`, `.gitignore`, `.env.example`, `README.md` | Full folder layout, dependencies installed, env templates & docs present | **Completed** | `package.json`, `.env.example`, `README.md` |
| 2 | Frontend development | React SPA pages, reusable cards, forms, context, services | All public, auth, student, and admin views built and compiled (`vite build`) | **Completed** | `client/src/App.jsx`, `client/src/pages/*`, `client/src/components/*` |
| 3 | Backend development | Modular Express REST API with MVC structure | Routes, controllers, middleware, storage service, error handler implemented | **Completed** | `server/server.js`, `server/routes/*`, `server/controllers/*` |
| 4 | Database configuration | MongoDB Atlas connection, schemas, indexes, seeding | 5 Mongoose schemas + indexes + idempotent seed script executed on Atlas | **Completed** | `server/config/db.js`, `server/models/*`, `server/seeds/seed.js` |
| 5 | Student authentication | Register, login, logout, persistent cookie session | Validated registration (`student` forced), login, logout, `/me` tested | **Completed** | `server/controllers/authController.js`, `client/src/pages/RegisterPage.jsx` |
| 6 | Admin authentication | Secure pre-seeded admin login, no public admin registration | Admin seeded from `.env`, login & `requireAdmin` guard verified | **Completed** | `server/seeds/seed.js`, `server/middleware/authMiddleware.js` |
| 7 | Student dashboard | Welcome banner, bookmarks, recent items, Upload & My Submissions tabs | Implemented all tabs, bookmark persistence, recent views, submission tracking | **Completed** | `client/src/pages/StudentDashboardPage.jsx` |
| 8 | Admin dashboard | Sidebar console, KPIs, approvals, resources, uploads, subjects, users | Implemented all 6 tabs and confirmation modals | **Completed** | `client/src/pages/AdminDashboardPage.jsx` |
| 9 | Resource repository | 17 seeded items, approved-only public grid, details & preview | Public library filters `approved` + `isPublished`, PDF iframe inline; seeded sample `.mp4` is placeholder | **Completed** | `client/src/pages/ExplorePage.jsx`, `client/src/pages/ResourceDetailsPage.jsx` |
| 10 | Search and filtering | Combined search + subject, type, date range, sort, pagination | Backend regex/query filtering across all fields + URL param sync verified | **Completed** | `server/controllers/resourceController.js`, `client/src/pages/ExplorePage.jsx` |
| 11 | File upload | Student & admin upload with progress bar and Cloudinary/local storage | Multer + `storageService` (Cloudinary + local fallback) tested live | **Completed** | `client/src/components/UploadResourceForm.jsx`, `server/services/storageService.js` |
| 12 | File validation | Restrict extensions and 50 MB size on client & server | Client regex/size check + Multer `fileFilter` & `limits` tested (`400` on `.exe` & `51 MB`) | **Completed** | `server/middleware/uploadMiddleware.js`, `client/src/components/UploadResourceForm.jsx` |
| 13 | Admin approval system | Pending/approved/rejected moderation, mandatory reason, resubmit flow | Full backend & UI implemented; 18-case API workflow passed | **Completed** | `server/controllers/adminController.js`, `client/src/pages/AdminDashboardPage.jsx` |
| 14 | Resource download | Stream local files / redirect Cloudinary + increment public downloads | Implemented & tested (`200` binary download); private access restricted to owner/admin | **Completed** | `server/controllers/resourceController.js` (`downloadResource`) |
| 15 | Profile management | View profile & update profile details / password | Profile info is read-only in Dashboard (`Profile` tab); editing profile/password not built | **Partially Completed** | `client/src/pages/StudentDashboardPage.jsx` (Profile tab) |
| 16 | Password recovery | Forgot password / email reset flow | No password reset routes or UI implemented | **Not Implemented** | — |
| 17 | Responsive UI | Mobile, tablet, desktop layouts | Tailwind responsive grids/drawers implemented in code; live Chrome visual check not run | **Not Verified** | `client/src/components/Navbar.jsx`, `client/src/pages/*` |
| 18 | Error handling | Centralized API error responses, 404 handler, UI toast/error states | `errorHandler`, `notFound`, `extractErrorMessage`, inline alerts implemented & tested | **Completed** | `server/middleware/errorMiddleware.js`, `client/src/services/api.js` |
| 19 | Security implementation | `bcryptjs`, JWT cookies, RBAC, helmet, CORS, rate limit, ownership checks | Implemented & verified (`403` on unauthorized admin/student actions) | **Completed** | `server/middleware/authMiddleware.js`, `server/server.js` |
| 20 | Testing | Automated API/security tests + browser UI check | API & moderation suites passed; automated headless Chrome UI test not executed | **Partially Completed** | Scratch integration scripts (`verify_api.mjs`, `verify_moderation_workflow.mjs`) |
| 21 | Deployment | Host frontend (Vercel) & backend (Render) | Frontend live at `https://edu-vault-rouge-ten.vercel.app/` (`client/vercel.json`); Backend live at `https://eduvault-ji6n.onrender.com` (`render.yaml`, `trust proxy`, `Bearer` fallback) and verified end-to-end | **Completed** | `render.yaml`, `client/vercel.json`, `README.md` |

---

### Live Production Deployment Summary

| Layer | Platform | Live Endpoint / Configuration | Notes |
| :--- | :--- | :--- | :--- |
| **Frontend SPA** | Vercel | `https://edu-vault-rouge-ten.vercel.app/` | Root dir `client/`, `vite build`, SPA rewrites via `client/vercel.json`, `VITE_API_URL` pointed to Render API |
| **Backend REST API** | Render (Web Service) | `https://eduvault-ji6n.onrender.com` | Root dir `server/`, `npm start`, `trust proxy: 1`, `CLIENT_URL` restricted to Vercel origin, health check at `/api/health` |
| **Database** | MongoDB Atlas | Cluster `eduvault1` (`db: eduvault`) | Network access open for Render (`0.0.0.0/0`), seeded with 10 subjects & sample resources |
| **File Storage** | Cloudinary | Folder `eduvault/materials` | Handles new student/admin uploads (`raw` / `video`); seeded sample files served from `server/uploads/samples/` |
| **Free-Tier Behavior** | Render Free Plan | Cold-start spin-down after ~15 min idle | First request after inactivity takes ~30–50s to wake the backend instance |

---

## 21. Limitations & Future Scope

### Genuine Current Limitations
1. **No Profile Editing or Password Recovery**: Students can view their profile details, but cannot update their name, change password, or recover a forgotten password via email.
2. **Sample Video & Office File Previews**: Seeded `Neural Networks` uses a 32-byte `.mp4` header placeholder (so it intentionally displays the download fallback rather than playing), and binary `.pptx`/`.docx`/`.xlsx` files do not preview inline on `localhost`.
3. **No Real-Time or Email Notifications**: Students must check **My Submissions** to see approval/rejection updates; no email or WebSocket alerts are sent.
4. **Local vs. Cloud Seed Files**: The 17 seeded sample files reside locally in `server/uploads/samples/`, whereas admin/student uploads use Cloudinary when configured.
5. **Visual Browser Responsiveness Not Automatically Verified**: Verified at build/code level, pending manual browser inspection across device sizes.

### Realistic Future Enhancements
- **In-App & Email Notifications**: Notify students automatically when a submission is approved or rejected.
- **Profile & Password Management**: Self-service password change and SMTP-based forgot-password reset.
- **Ratings, Comments & Reporting**: Allow students to rate resource clarity and report outdated materials.
- **Office Viewer Integration**: Enable Microsoft Office Online / Google Docs viewer embeds for `.pptx`/`.docx`/`.xlsx` once hosted on public HTTPS URLs.
- **Advanced Analytics**: Subject-wise contribution trends and download charts in the Admin Console.
- **Accessibility & Dark Mode**: High-contrast study theme toggle and full keyboard/screen-reader audit.

---

## 22. Conclusion

EduVault delivers a complete, security-enforced, full-stack academic material repository tailored for college students and administrators. By combining a calm Bento-grid React interface with Express REST APIs, MongoDB Atlas persistence, Cloudinary storage, and a strict Student Upload → Admin Moderation workflow, the system directly addresses the disorganization and lack of verification in traditional academic file sharing while maintaining strict separation between student and administrator privileges.

---

## 23. Screenshots & Diagrams Required for the University Report

### Recommended Screenshots to Capture Manually (from `https://edu-vault-rouge-ten.vercel.app/` or `http://localhost:5173/`)
1. **Home Page** (Hero search, live statistics Bento cards, featured resources)
2. **Subjects Page** (`/subjects` showing all 10 academic subjects and counts)
3. **Explore Materials Page** (`/explore` with combined filters and search results)
4. **Resource Details Page (PDF Preview)** (`/resources/:id` showing inline PDF viewer & metadata)
5. **Student Registration & Login Pages** (`/register` and `/login`)
6. **Student Dashboard Overview & Bookmarks** (`/dashboard`)
7. **Student Upload Resource Form** (`/dashboard?tab=upload`)
8. **Student My Submissions Page** (`/dashboard?tab=submissions` showing Pending, Approved, and Rejected with rejection reason)
9. **Rejected Resource Edit & Resubmit Modal**
10. **Admin Login & Admin Dashboard Overview** (`/admin`)
11. **Admin Resource Approvals Queue** (showing pending submission + Preview/Approve/Reject buttons)
12. **Admin Rejection Reason Modal & Approval Confirmation Modal**
13. **Admin Direct Upload / Manage Resources / Manage Subjects / Registered Users**
14. **Mobile Responsive View** (Chrome DevTools ~390px width showing mobile navigation drawer & stacked cards)

### Diagrams Included / Ready for Report
- System Architecture Diagram (Section 11)
- Use Case Summary / Diagram (Section 11)
- DFD Level 0 & Level 1 (Section 11)
- Student Submission & Admin Approval Workflow Flowchart (Section 11)
- Database ER Diagram (Section 12)

---

## 24. References to Important Source Files

- **Server Entry & Config**: `server/server.js`, `server/config/db.js`, `server/config/cloudinary.js`
- **Database Models**: `server/models/User.js`, `server/models/Subject.js`, `server/models/Resource.js`, `server/models/Bookmark.js`, `server/models/DownloadHistory.js`
- **Security & Upload Middleware**: `server/middleware/authMiddleware.js`, `server/middleware/uploadMiddleware.js`, `server/middleware/errorMiddleware.js`
- **Controllers & Services**: `server/controllers/authController.js`, `server/controllers/resourceController.js`, `server/controllers/adminController.js`, `server/controllers/subjectController.js`, `server/controllers/bookmarkController.js`, `server/services/storageService.js`
- **Routes & Seeder**: `server/routes/*.js`, `server/seeds/seed.js`, `server/seeds/sampleFileGenerator.js`
- **Frontend Core & Context**: `client/src/App.jsx`, `client/src/context/AuthContext.jsx`, `client/src/services/*.js`, `client/src/utils/formatters.js`
- **Deployment & Build Configs**: `render.yaml`, `client/vercel.json`, `.env.example`, `README.md`
- **Frontend UI & Pages**: `client/src/components/Navbar.jsx`, `client/src/components/UploadResourceForm.jsx`, `client/src/pages/HomePage.jsx`, `client/src/pages/ExplorePage.jsx`, `client/src/pages/ResourceDetailsPage.jsx`, `client/src/pages/StudentDashboardPage.jsx`, `client/src/pages/AdminDashboardPage.jsx`
