# GYMFLOW — Full Stack Gym Management System

React (Vite + Tailwind) frontend · Node.js + Express API · MySQL (phpMyAdmin) · JWT auth

```
gymflow/
├── backend/    Express API  (port 5000)
└── frontend/   React app    (port 5173)  — your original design, unchanged
```

## 1. Database (phpMyAdmin)
1. Start **Apache + MySQL** in XAMPP/WAMP.
2. Open `http://localhost/phpmyadmin` → **Import** → choose `backend/database/gym.sql` → **Go**.
   (This creates the `gym` database, all tables, 3 plans and 2 trainers.)

## 2. Backend
```bash
cd backend
npm install
# edit .env if your MySQL has a password (DB_PASSWORD) and set a strong JWT_SECRET
npm run seed     # creates the admin account
npm run dev      # http://localhost:5000
```
**Admin login:** `admin@gymflow.com` / `Admin@123` (change it after first login)

## 3. Frontend
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```
API URL is set in `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`).

## Pages
| Route | Access | What |
|---|---|---|
| `/` | public | Landing page (contact form now saves to DB) |
| `/register`, `/login` | public | Sign up / Sign in |
| `/dashboard` | member | My memberships, subscribe to a plan, payments |
| `/admin` | admin only | Stats + monthly revenue |
| `/admin/users` `plans` `trainers` `memberships` `payments` `messages` | admin only | Full CRUD with search |

## API
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me`
- `GET /api/public/plans` · `POST /api/public/contact`
- `GET /api/me/dashboard` · `POST /api/me/subscribe` (JWT)
- `/api/admin/*` — stats, users, plans, trainers, memberships, payments, messages (JWT + admin role)

Send the token as `Authorization: Bearer <token>`. Passwords are hashed with bcrypt.
Anyone registering through the site is always a `member`; only an admin can create another admin.
