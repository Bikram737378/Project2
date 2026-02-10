## Professional Library Management System

This project is a **full-stack, production-ready Library Management System** designed for schools, universities, and public libraries. It includes:

- **Modern React + Tailwind CSS frontend** (Vite)
- **Node.js + Express backend** with **MongoDB**
- **JWT-based authentication** for admins and students
- **Role-based access control**, audit logging, and reporting endpoints
- **Hooks for AI recommendations, analytics, and natural language queries**

### Folder structure

- **frontend** (existing root)
  - `src/` React UI, dashboards, auth pages
  - `src/utils/auth.js` talks to the backend using JWT
- **backend** (`server/` folder)
  - `server/src/app.js` Express app
  - `server/src/server.js` startup entrypoint
  - `server/src/models/*` MongoDB models (`Admin`, `Student`, `Book`, `Loan`, `AuditLog`)
  - `server/src/routes/*` REST endpoints (`/api/auth`, `/api/books`, `/api/loans`, `/api/reports`, `/api/ai`)
  - `server/src/services/*` business logic (auth, inventory, loans, reports, AI hooks)

### Running locally

1. **Install frontend dependencies** (from project root):

```bash
npm install
```

2. **Install backend dependencies**:

```bash
cd server
npm install
```

3. **Configure environment variables**:

- Copy `.env.example` to `.env` in the project root and adjust values as needed (MongoDB URI, JWT secret, etc.).

4. **Start backend**:

```bash
cd server
npm run dev
```

Backend will run on `http://localhost:4000`.

5. **Start frontend** (in another terminal, from project root):

```bash
npm run dev
```

Frontend will run on `http://localhost:5173` and talk to the backend via `VITE_API_BASE_URL`.

### High-level capabilities

- **User management**
  - Students: email signup + secure login, borrowing history
  - Admins: Super Admin, Library Manager, Assistant Admin roles, JWT-secured login
- **Inventory**
  - Add/edit books with title, author, ISBN, genre, shelf location
  - Auto-generated barcodes/QR codes and low-stock tracking
- **Borrowing & returns**
  - Loan records with due dates and automatic fine calculation
  - Automatic updates to `availableCopies`
- **Reporting**
  - Dashboard summary: total books, active students, total loans, overdue loans
  - Daily transaction reports (JSON; can be exported to PDF/CSV/Excel by an external reporting layer)
- **AI hooks**
  - `/api/ai/recommendations/:studentId` for recommendation engines
  - `/api/ai/natural-language-query` for admin natural language analytics

This backend is intentionally modular and **SaaS-ready**: you can containerize `server/` and the frontend separately, attach managed MongoDB (e.g., Atlas), and plug in your preferred AI and messaging providers for email/SMS/push notifications and advanced analytics.
