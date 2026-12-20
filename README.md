# BorrowBox — Why Buy When You Can Borrow?

## 1. Project Name and Description
**BorrowBox** is a peer-to-peer item sharing and borrowing platform built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It enables community members to list items they own but rarely use and borrow items from others nearby when needed—encouraging resource sharing, reducing unnecessary purchases, and promoting sustainable consumption.

---

## 2. Problem Statement
People frequently purchase products they only need occasionally (such as cameras, cordless drills, sports equipment, books, or travel gear), while many neighbors own those same items sitting unused. BorrowBox provides a centralized, organized platform where users can list items, discover available items nearby, send and manage borrowing requests, and track returns.

---

## 3. Features and Functionality
- **User Authentication & Profile Management:** Registration, login, bcrypt password hashing, JWT authentication, protected routes, and profile editing.
- **Item Listing Management:** Create, view, edit, delete, and toggle availability (`Available` / `Unavailable`) for listed items with category, condition (`New`, `Good`, `Fair`), location, and borrowing instructions.
- **Marketplace & Discovery:** Search by keyword, filter by category and availability, sort by newest/oldest, and view full item and lender details.
- **Borrowing Request Workflow:**
  - Send borrowing requests with start date, expected return date, and optional message.
  - Business rules enforced on backend: cannot borrow own item, cannot request unavailable items, return date must be after start date, and overlapping approved/active bookings are prevented.
  - Lender actions: approve or reject pending requests, confirm returns.
  - Borrower actions: cancel pending requests, initiate returns.
- **Personalized Dashboard:** Overview metrics (total listed items, pending incoming requests, active lending, active borrowing, completed returns), plus previews of listings, requests, and borrowing history.
- **Return Management:** Borrowers can initiate a return; lenders confirm the return, transitioning status to `Returned` and restoring item availability.

---

## 4. Technologies Used
- **Frontend:** React 18, Vite, React Router DOM, Axios, Tailwind CSS v4, Lucide React, React Hot Toast, React Context API.
- **Backend:** Node.js, Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`.
- **Database:** MongoDB Atlas (Mongoose).
- **Testing:** Node.js built-in test runner (`node --test`), `supertest`, `mongodb-memory-server`.

---

## 5. Application Architecture
```text
borrowbox/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/       # ConfirmDialog, EmptyState, Footer, ItemCard, ItemForm, LoadingSpinner, Navbar, ProtectedRoute, StatusBadge
│       ├── context/          # AuthContext
│       ├── layouts/          # MainLayout
│       ├── pages/            # All 12 application pages
│       ├── services/         # Axios API client & endpoint wrappers
│       ├── utils/            # Constants, date formatting, badge styles
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── config/db.js          # MongoDB connection helper
│   ├── controllers/          # authController, userController, itemController, requestController, dashboardController
│   ├── middleware/           # auth, validate, errorHandler
│   ├── models/               # User, Item, BorrowRequest
│   ├── routes/               # authRoutes, userRoutes, itemRoutes, requestRoutes, dashboardRoutes
│   ├── services/             # requestService (overlapping booking check)
│   ├── tests/                # api.test.js integration suite
│   ├── utils/                # ApiError, generateToken
│   ├── app.js
│   └── server.js
├── .gitignore
└── README.md
```

---

## 6. Database Design
- **Users Collection:** `name`, `email` (unique), `password` (bcrypt-hashed), `phone`, `location`, `profileImage`, `createdAt`, `updatedAt`.
- **Items Collection:** `owner` (ref `User`), `title`, `description`, `category`, `image`, `condition` (`New` | `Good` | `Fair`), `location`, `availabilityStatus` (`Available` | `Unavailable`), `borrowingInstructions`, `createdAt`, `updatedAt`.
- **BorrowRequests Collection:** `item` (ref `Item`), `borrower` (ref `User`), `lender` (ref `User`), `startDate`, `returnDate`, `message`, `status` (`Pending` | `Approved` | `Rejected` | `Active` | `Returned` | `Cancelled`), `returnRequested`, `returnedAt`, `createdAt`, `updatedAt`.

---

## 7. Installation and Setup Instructions
1. Clone the repository:
   ```bash
   git clone <your-public-repo-url>
   cd borrowbox
   ```
2. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

---

## 8. Environment Variable Configuration
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/borrowbox?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

BorrowBox uses MongoDB transactions when approving borrowing requests. The configured MongoDB deployment must be a replica set or sharded cluster; standalone MongoDB servers are not supported. MongoDB Atlas deployments support transactions.

Optionally create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. Instructions to Run Frontend and Backend
Start the backend API server (from `server/`):
```bash
npm run dev
```
Start the frontend Vite dev server (from `client/`):
```bash
npm run dev
```
The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## 10. API Documentation Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Authenticate user & return JWT |
| GET | `/api/auth/me` | Private | Get current authenticated user |
| GET | `/api/users/profile` | Private | Get user profile |
| PUT | `/api/users/profile` | Private | Update user profile |
| GET | `/api/items` | Public | Search, filter, and sort items |
| GET | `/api/items/my-listings` | Private | Get items listed by current user |
| GET | `/api/items/:id` | Public | Get item details |
| POST | `/api/items` | Private | Create a new item listing |
| PUT | `/api/items/:id` | Private | Update an item (owner only) |
| DELETE | `/api/items/:id` | Private | Delete an item (owner only) |
| POST | `/api/requests` | Private | Send a borrowing request |
| GET | `/api/requests/sent` | Private | List requests sent by user |
| GET | `/api/requests/received` | Private | List incoming requests for user's items |
| GET | `/api/requests/:id` | Private | Get request details (borrower/lender only) |
| PUT | `/api/requests/:id/approve` | Private | Approve a pending request (lender only) |
| PUT | `/api/requests/:id/reject` | Private | Reject a pending request (lender only) |
| PUT | `/api/requests/:id/cancel` | Private | Cancel a pending request (borrower only) |
| PUT | `/api/requests/:id/return` | Private | Initiate return (borrower) or confirm return (lender) |
| GET | `/api/dashboard/stats` | Private | Get personalized dashboard metrics |

---

## 11. Screenshots of the Application
_Add screenshots of the Landing Page, Marketplace, Item Details, Dashboard, and Request workflows after running with your MongoDB Atlas instance._

---

## 12. Testing and Debugging Details
- **Backend Integration Suite (`server/tests/api.test.js`):**
  - Executed via `npm test` in `server/` using `node --test`, `supertest`, and `mongodb-memory-server`.
  - Verified 4/4 test suites passing:
    1. User registration, duplicate email conflict (`409`), login, invalid credentials (`401`), and protected route access (`401`/`200`).
    2. Profile updates (`PUT /api/users/profile`).
    3. Item CRUD, search/category filtering, ownership enforcement (`403`), and invalid MongoDB ObjectId handling (`400`).
    4. Borrowing workflow: self-borrow prevention (`400`), date validation (`400`), lender-only approval (`403`), overlapping booking prevention (`409`), pending request cancellation, borrower return initiation, lender return confirmation restoring item availability, and dashboard stats.
- **Frontend Production Build:**
  - Verified `npm run build` in `client/` completes cleanly via Vite (`dist/` bundle generated).

---

## 13. Known Limitations
- Item and profile images use URL strings rather than direct file/cloud binary uploads (e.g., Cloudinary/S3).
- Real-time push notifications/chat between borrowers and lenders are not implemented; status updates are reflected on page load/action.
- Geographic proximity filtering uses text matching on `location` rather than geospatial coordinates.

---

## 14. AI Development Experience
Google Antigravity was used to scaffold the modular MERN architecture, implement backend REST APIs and Mongoose schemas, build the 12-page React + Tailwind CSS frontend, and create the automated API integration test suite.

---

## 15. Code0 Development Activities (To Be Completed by Developer)
> **Note:** Record only genuine activities performed with the **Code0 VS Code Extension by Frigga** during your development and verification session.

- **Activity 1 – Application Understanding:** _(Prompt used, Code0 explanation received, verification performed against source code, outcome)_
- **Activity 2 – Backend API / Route Review:** _(Prompt used, assistance received, Postman verification, outcome)_
- **Activity 3 – MongoDB / Mongoose Integration:** _(Prompt used, assistance received, DB verification, outcome)_
- **Activity 4 – Debugging / Refactoring:** _(Prompt used, issue investigated, fix verified, outcome)_

---

## 16. Future Enhancements
- Direct image upload support with cloud storage (Cloudinary or AWS S3).
- In-app messaging between borrowers and lenders.
- User ratings and reviews after completed returns.
- Calendar availability picker showing booked date ranges on each item page.
#   B o r r o w B o x - M E R N  
 