# CampusConnect – Student Management & Campus Services System

## 1. Abstract
CampusConnect is a full-stack university student management and campus services web application built with Node.js, Express.js, MongoDB Atlas, Mongoose, and React (Vite). It enables students to register, log in, manage their academic profiles, browse courses, upload documents, and submit campus service requests, while administrators manage student records, courses, documents, service request statuses, and CSV reports.

## 2. Problem Statement
Manual student record keeping, paper-based service requests, and scattered document submissions slow down university administration. CampusConnect centralizes these workflows into a secure, role-based web portal.

## 3. Objectives & Scope
- Demonstrate all 10 modules of the Node.js & MongoDB syllabus in a clean, explainable codebase.
- Implement real MongoDB Atlas CRUD operations, JWT authentication, `bcrypt` password hashing, role-based authorization (`admin` vs `student`), Node.js `fs` operations, Buffers, and Streams.
- **Database Rule:** Uses **only MongoDB Atlas** with Mongoose. **SQLite is explicitly excluded** per faculty instruction.

## 4. Technology Stack
- **Frontend:** React.js, Vite, JavaScript, HTML, CSS, React Router, Axios
- **Backend:** Node.js, Express.js, JavaScript
- **Database:** MongoDB Atlas, Mongoose
- **Auth & Security:** `bcrypt`, `jsonwebtoken` (JWT Bearer tokens)
- **File Handling & Streams:** Node.js `fs` / `fs.promises`, `Buffer`, `Readable`, `Writable`, `Duplex`, `Transform` streams, `multer`
- **Testing:** Postman

## 5. Folder Structure
```text
CampusConnect/
├── client/
│   ├── src/
│   │   ├── components/   # Navbar, Sidebar, ProtectedRoute, Forms, DataTable
│   │   ├── pages/        # Login, Register, Dashboard, Students, Courses, Documents, Requests, Profile
│   │   ├── context/      # AuthContext.jsx
│   │   ├── services/     # api.js (Axios)
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── config/           # db.js (MongoDB Atlas connection)
│   ├── models/           # User.js, Student.js, Course.js, ServiceRequest.js, Document.js
│   ├── controllers/      # authController, studentController, courseController, requestController, documentController
│   ├── routes/           # authRoutes, studentRoutes, courseRoutes, requestRoutes, documentRoutes
│   ├── middleware/       # authMiddleware.js, roleMiddleware.js, errorMiddleware.js
│   ├── utils/            # fileUtils.js, reportUtils.js, seedAdmin.js
│   ├── uploads/          # Multer uploaded files
│   ├── reports/          # Generated CSV reports
│   ├── logs/             # error.log
│   ├── .env.example
│   └── server.js
├── CampusConnect.postman_collection.json
└── README.md
```

## 6. MongoDB Design (Database vs Collection vs Document)
- **Database (`campusconnect_db`):** The top-level container in MongoDB Atlas.
- **Collection:** A group of related documents (similar to a table), e.g., `users`, `students`, `courses`, `servicerequests`, `documents`.
- **Document:** A single JSON-like BSON record inside a collection, uniquely identified by an `ObjectId` (`_id`).

## 7. Setup & Running the Application
### Backend
1. `cd CampusConnect/server`
2. `npm install`
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
4. Seed the initial admin account: `node utils/seedAdmin.js`
5. Start server: `npm run dev` (runs on `http://localhost:5000`)

### Frontend
1. `cd CampusConnect/client`
2. `npm install`
3. Start Vite dev server: `npm run dev` (runs on `http://localhost:5173`)

## 8. Syllabus Mapping Table
| Module | Topic | Implementation File(s) |
| :--- | :--- | :--- |
| Module 1 | Node.js & Express Fundamentals | `server/server.js`, `server/package.json` |
| Module 2 | MongoDB Operations | `server/config/db.js`, `server/models/*` |
| Module 3 | RESTful APIs & Validation | `server/controllers/*`, `server/routes/*` |
| Module 4 | Authentication & JWT | `server/controllers/authController.js`, `server/routes/authRoutes.js` |
| Module 5 | Middleware & Authorization | `server/middleware/authMiddleware.js`, `roleMiddleware.js`, `errorMiddleware.js` |
| Module 6 | File Handling & Async (Callbacks, Promises, Buffers) | `server/utils/fileUtils.js`, `server/middleware/errorMiddleware.js` |
| Module 7 | Streams (Readable, Writable, Duplex, Transform, Pipe) | `server/utils/reportUtils.js`, `server/controllers/documentController.js` |
| Module 8 | MongoDB & Mongoose Integration | `server/config/db.js`, `server/models/*` |
| Module 9 | MongoDB CRUD, Search, Filter, Sort, Pagination | `studentController.js`, `courseController.js`, `requestController.js` |
| Module 10 | Secure APIs & Full-Stack Integration | `client/src/*`, `server/*` |

## 9. Five-Member Contribution Allocation
- **Member 1 (Node.js, Express & DB Connection):** `server.js`, `config/db.js`, `models/`
- **Member 2 (Authentication):** `authController.js`, `authRoutes.js`, `User.js`, `AuthContext.jsx`
- **Member 3 (Middleware & Authorization):** `authMiddleware.js`, `roleMiddleware.js`, `errorMiddleware.js`, `ProtectedRoute.jsx`
- **Member 4 (File Handling & Streams):** `fileUtils.js`, `reportUtils.js`, `documentController.js`, `documentRoutes.js`
- **Member 5 (REST APIs, CRUD & Frontend):** `studentController.js`, `courseController.js`, `requestController.js`, React pages & Postman collection

## 10. Postman Testing
Import `CampusConnect/CampusConnect.postman_collection.json` into Postman, set the `token` collection variable after running **Login**, and test all endpoints.
