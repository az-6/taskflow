# 🚀 Boilerplate JS + SQL (Next.js + Express + MySQL)

Boilerplate fullstack modern dengan arsitektur **CSR (Controller-Service-Repository)**, siap pakai untuk membangun aplikasi SaaS dengan autentikasi, pembayaran, dan manajemen subscription.

---

## 📁 Struktur Proyek

```
boilerplate-js-sql/
├── client/          # Frontend (Next.js 16 App Router)
└── server/          # Backend (Express.js + Prisma)
```

---

## 🖥️ CLIENT (Frontend)

### Tech Stack

| Kategori | Library / Tool | Versi | Fungsi |
|---|---|---|---|
| **Framework** | Next.js | 16.1.1 | App Router, SSR/SSG |
| **UI** | React | 19 | UI rendering |
| **Styling** | TailwindCSS | v4 | CSS-first utility framework |
| **UI Components** | Radix UI | ^2.x | Headless accessible components |
| **Icons** | Lucide React | ^0.562 | Icon library |
| **Animasi** | tw-animate-css | ^1.4 | CSS animations via Tailwind |
| **Theme** | next-themes | ^0.4 | Dark/Light mode toggle |

### State & Data Fetching

| Library | Fungsi |
|---|---|
| **Zustand** v5 | Global state management (per-domain store) |
| **TanStack Query** v5 | Server state, caching, fetch lifecycle |
| **Axios** | HTTP client dengan interceptor 401 |

### Form & Validasi

| Library | Fungsi |
|---|---|
| **React Hook Form** v7 | Form state management |
| **@hookform/resolvers** | Integrasi RHF ↔ Zod |
| **Zod** v4 | Schema validation (single source of truth) |

### Auth

| Library | Fungsi |
|---|---|
| **Better Auth** (React) | `createAuthClient` — session-based auth client |

### Utilities

| Library | Fungsi |
|---|---|
| **clsx** | Conditional className builder |
| **tailwind-merge** | Merge Tailwind classes tanpa konflik |
| **class-variance-authority** | Komponen variant system (seperti Shadcn) |
| **Sonner** | Toast notification |

### Struktur Folder Client

```
client/
├── app/
│   ├── (auth)/          # Route group: login, register, reset-password
│   ├── dashboard/       # Protected route (hanya untuk user login)
│   ├── layout.jsx       # Root layout
│   └── globals.css      # Global CSS + Tailwind v4 config
├── components/
│   ├── auth/            # Komponen form auth (Login, Register, dll.)
│   ├── ui/              # Shadcn-style components (Button, Input, dll.)
│   ├── mode-toggle.jsx  # Dark/Light mode switcher
│   └── theme-provider.jsx
├── lib/
│   ├── auth-client.js   # Better Auth client setup
│   ├── axios.js         # Axios instance + interceptor
│   └── utils.js         # Utility helpers (cn, dll.)
├── store/
│   └── use-ui-store.js  # Zustand UI store
└── middleware.js         # Next.js route protection middleware
```

### Route Protection (middleware.js)

Next.js Middleware melakukan redirect otomatis:
- `/` → redirect ke `/dashboard` (jika login) atau `/login` (jika belum)
- `/dashboard/*` → redirect ke `/login` jika belum ada session
- `/login`, `/register` → redirect ke `/dashboard` jika sudah login

---

## 🖧 SERVER (Backend)

### Tech Stack

| Kategori | Library / Tool | Versi | Fungsi |
|---|---|---|---|
| **Runtime** | Node.js | - | JavaScript runtime |
| **Framework** | Express.js | v5 | HTTP server framework |
| **ORM** | Prisma | v6 | Database ORM (schema-first) |
| **Database** | MySQL | - | Relational database |
| **Auth** | Better Auth | ^1.4 | Session auth dengan Prisma adapter |
| **Validasi** | Zod | v4 | Schema validation di middleware |
| **Email** | Nodemailer | ^7 | Kirim email (reset password, dll.) |
| **Payment** | midtrans-client | ^1.4 | Payment gateway (verify signature) |
| **Scheduler** | node-cron | ^4 | Scheduled jobs (cron tasks) |

### Security Middleware

| Library | Fungsi |
|---|---|
| **Helmet** | Set security HTTP headers |
| **CORS** | Whitelist origin (frontend URL only) |
| **express-rate-limit** | Rate limiting: 100 req/15min (API), 20 req/15min (Auth) |
| **compression** | Gzip response compression |

### Struktur Folder Server

```
server/
├── prisma/
│   ├── schema.prisma    # Database schema (source of truth)
│   └── migrations/      # Prisma migration history
└── src/
    ├── config/
    │   ├── auth.js      # Better Auth config + email hooks
    │   └── db.js        # Prisma client singleton
    ├── middlewares/      # Custom middlewares (validasi, auth check, dll.)
    ├── services/
    │   └── email.service.js  # Nodemailer email service
    ├── validations/
    │   └── user.schema.js    # Zod schema untuk user
    └── server.js        # Entry point Express app
```

### Arsitektur Backend (CSR Pattern)

```
Request → Route → Middleware (Zod) → Controller → Service → Repository (Prisma) → MySQL
```

> **Catatan:** Boilerplate ini menyediakan lapisan `config`, `services`, `middlewares`, dan `validations`. Folder `controllers`, `repositories`, dan `routes` perlu dibuat saat menambahkan fitur baru.

---

## 🗄️ Database Schema (Prisma)

| Model | Tabel | Keterangan |
|---|---|---|
| `User` | `users` | Data pengguna + subscription fields |
| `Account` | `accounts` | OAuth / credential account (relasi ke User) |
| `Session` | `sessions` | Session aktif per user |
| `Verification` | `verifications` | Token verifikasi (reset password, email verify) |

### User Fields Penting

```prisma
model User {
  role                   String    @default("user")
  subscriptionTier       String    @default("free")
  subscriptionStatus     String    @default("active")
  subscriptionStartDate  DateTime  @default(now())
  subscriptionExpiryDate DateTime?
}
```

> Subscription fields sudah terintegrasi langsung di model `User` (flattened), siap untuk fitur SaaS tier/billing.

---

## 🔐 Autentikasi (Better Auth)

- **Email & Password** — register, login, auto sign-in setelah register
- **Reset Password** — via email (Nodemailer), halaman `/reset-password?token=`
- **Session** — disimpan di database (`sessions` table), cookie HttpOnly
- **Custom Fields** — `phoneNumber`, `role`, `subscriptionTier`, dll.
- **Database Hooks** — validasi `phoneNumber` dengan Zod sebelum user dibuat
- **Cookie Config** — `HttpOnly: true`, `Secure: true` (production), `SameSite: lax`

---

## 🐳 Docker

Kedua service (client & server) memiliki `Dockerfile` dan `docker-compose.yml` masing-masing, siap untuk deployment containerized.

---

## ⚙️ Environment Variables

### Client (`.env`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Server (`.env`)
```env
DATABASE_URL=mysql://user:password@host:3306/dbname
BETTER_AUTH_SECRET=your-secret
CLIENT_URL=http://localhost:3000
BASE_URL=http://localhost:5000/api/auth
# Email (Nodemailer)
EMAIL_HOST=...
EMAIL_USER=...
EMAIL_PASS=...
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd client && npm install
```

### 2. Setup database

```bash
cd server
npx prisma migrate dev
npx prisma generate
```

### 3. Jalankan development server

```bash
# Server (port 5000)
cd server && npm run dev

# Client (port 3000)
cd client && npm run dev
```

---

## 📦 Fitur Siap Pakai

- [x] Autentikasi pengguna (register, login, logout)
- [x] Reset password via email
- [x] Route protection (Next.js Middleware)
- [x] Dark/Light mode
- [x] Subscription tier fields (free/premium)
- [x] Rate limiting (API & Auth terpisah)
- [x] Security headers (Helmet + CORS)
- [x] Gzip compression
- [x] Docker support
- [x] Form validation dengan Zod + React Hook Form
- [x] Global state (Zustand)
- [x] HTTP client dengan interceptor (Axios + TanStack Query)
- [x] Payment gateway ready (Midtrans)
- [x] Cron job ready (node-cron)
- [x] Email service (Nodemailer)
