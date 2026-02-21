# 📋 Implementation Plan: Mini SaaS Task Management

Membangun aplikasi **Task Management SaaS** di atas boilerplate yang sudah ada. Aplikasi ini memiliki sistem subscription (Free & Pro), payment via Midtrans, dan dashboard manajemen task. Pengguna Free mendapat batasan jumlah task/project, sedangkan pengguna Pro mendapat akses unlimited + fitur premium.

---

## ⚠️ User Review Required

> [!IMPORTANT]
> Berikut keputusan desain yang perlu konfirmasi sebelum eksekusi:
> 1. **Tier Limit** — Free: maks 3 project & 10 task/project. Pro: unlimited. Apakah angka ini sesuai? sesuai.
> 2. **Payment** — Menggunakan Midtrans Snap (one-time payment / lifetime Pro). Atau ingin bulanan/tahunan (recurring)? one-time payment
> 3. **Kolaborasi** — Apakah task/project bisa di-shared ke user lain, atau personal only? bisa di shared ke user lain
> 4. **Prioritas fitur** — Apakah perlu fitur **due date reminder via email** dan **subtask**? perlu

---

## 🗄️ Phase 1 — Database Schema

### [MODIFY] [schema.prisma](file:///c:/Users/ZHAFA/boilerplate-js-sql/server/prisma/schema.prisma)

Tambahkan model-model baru di bawah model `User` yang sudah ada:

```prisma
model Project {
  id          String   @id @default(uuid())
  userId      String
  name        String
  description String?  @db.Text
  color       String   @default("#6366f1")
  isArchived  Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks Task[]

  @@index([userId])
  @@map("projects")
}

model Task {
  id          String     @id @default(uuid())
  projectId   String
  userId      String
  title       String
  description String?    @db.Text
  status      String     @default("todo")   // todo | in_progress | done
  priority    String     @default("medium") // low | medium | high
  dueDate     DateTime?
  order       Int        @default(0)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([projectId])
  @@index([userId])
  @@index([status])
  @@map("tasks")
}

model Payment {
  id              String   @id @default(uuid())
  userId          String
  orderId         String   @unique
  amount          Int
  status          String   @default("pending") // pending | success | failed | expired
  snapToken       String?  @db.Text
  midtransOrderId String?
  paidAt          DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
  @@map("payments")
}
```

Juga tambahkan relasi balik di model `User`:
```prisma
projects  Project[]
tasks     Task[]
payments  Payment[]
```

---

## 🖧 Phase 2 — Backend (Server)

Arsitektur: **Route → Middleware (Zod) → Controller → Service → Repository (Prisma)**

### Folder baru yang dibuat:

```
server/src/
├── controllers/
│   ├── project.controller.js
│   ├── task.controller.js
│   └── payment.controller.js
├── services/
│   ├── project.service.js
│   ├── task.service.js
│   └── payment.service.js   (Midtrans Snap)
├── repositories/
│   ├── project.repository.js
│   ├── task.repository.js
│   └── payment.repository.js
├── routes/
│   ├── project.routes.js
│   ├── task.routes.js
│   └── payment.routes.js
├── middlewares/
│   ├── auth.middleware.js    (session check via Better Auth)
│   └── subscription.middleware.js (cek tier + limit)
└── validations/
    ├── project.schema.js     (Zod)
    ├── task.schema.js        (Zod)
    └── payment.schema.js     (Zod)
```

### Endpoints

#### Projects
| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| GET | `/api/projects` | ✅ | List semua project milik user |
| POST | `/api/projects` | ✅ | Buat project baru (cek limit Free) |
| GET | `/api/projects/:id` | ✅ | Detail project |
| PATCH | `/api/projects/:id` | ✅ | Update project |
| DELETE | `/api/projects/:id` | ✅ | Hapus project (cascade tasks) |

#### Tasks
| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| GET | `/api/projects/:id/tasks` | ✅ | List task per project |
| POST | `/api/projects/:id/tasks` | ✅ | Buat task baru (cek limit Free) |
| PATCH | `/api/tasks/:id` | ✅ | Update task (status, priority, dll.) |
| DELETE | `/api/tasks/:id` | ✅ | Hapus task |
| PATCH | `/api/tasks/:id/reorder` | ✅ | Update urutan task (drag & drop) |

#### Payment (Midtrans)
| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| POST | `/api/payment/create` | ✅ | Buat order + Snap token |
| POST | `/api/payment/notification` | ❌ (Midtrans webhook) | Verifikasi signature, update status |
| GET | `/api/payment/status` | ✅ | Cek status subscription user |

### [NEW] `auth.middleware.js`
- Validasi session cookie via `auth.api.getSession()`
- Inject `req.user` ke request berikutnya

### [NEW] `subscription.middleware.js`
- Cek `subscriptionTier` & `subscriptionStatus` dari `req.user`
- Untuk Free: hitung jumlah project/task, tolak jika melebihi limit
- Inject `req.isPro` ke request

### [NEW] `payment.service.js` (Midtrans)
- Buat Snap transaction dengan `midtrans-client`
- Verifikasi `signature_key` dari webhook notification
- Update `subscriptionTier = "pro"` + `subscriptionExpiryDate` setelah pembayaran sukses

### `node-cron` — Subscription Expiry Checker
- Job berjalan setiap hari tengah malam
- Cek user dengan `subscriptionExpiryDate < now()` → reset ke `free`

---

## 🖥️ Phase 3 — Frontend (Client)

### Halaman Baru

```
client/app/
├── dashboard/
│   ├── page.jsx              # Dashboard overview (stats card)
│   ├── projects/
│   │   ├── page.jsx          # List semua project
│   │   └── [id]/
│   │       └── page.jsx      # Kanban / List view tasks
│   └── settings/
│       └── page.jsx          # Profil user + subscription info
├── pricing/
│   └── page.jsx              # Halaman pricing (Free vs Pro)
└── payment/
    ├── success/page.jsx
    └── failed/page.jsx
```

### Komponen Baru

```
client/components/
├── dashboard/
│   ├── stats-card.jsx        # Card ringkasan (total task, done, dll.)
│   ├── project-card.jsx      # Card project di list
│   └── project-form.jsx      # Modal create/edit project
├── tasks/
│   ├── kanban-board.jsx      # Board dengan kolom todo/in_progress/done
│   ├── task-card.jsx         # Card task di kanban
│   ├── task-form.jsx         # Modal create/edit task
│   └── task-list.jsx         # List view task
├── payment/
│   └── pricing-card.jsx      # Card Free vs Pro
└── shared/
    ├── upgrade-banner.jsx    # Banner "Upgrade to Pro" saat limit tercapai
    └── pro-badge.jsx         # Badge Pro di sidebar/header
```

### State Management (Zustand)

```
client/store/
├── use-project-store.js      # Active project, view mode (kanban/list)
├── use-task-store.js         # Task filters, selected task
└── use-ui-store.js           # (sudah ada) sidebar open, modals
```

### TanStack Query — Query Keys

| Query Key | Endpoint |
|---|---|
| `['projects']` | GET `/api/projects` |
| `['project', id]` | GET `/api/projects/:id` |
| `['tasks', projectId]` | GET `/api/projects/:id/tasks` |
| `['payment-status']` | GET `/api/payment/status` |

---

## 💳 Phase 4 — Payment Flow (Midtrans Snap)

```
User klik "Upgrade to Pro"
  → POST /api/payment/create (buat order di DB, dapatkan snapToken)
  → Client load Midtrans Snap popup (window.snap.pay(token))
  → User bayar
  → Midtrans kirim webhook → POST /api/payment/notification
      → Verifikasi signature
      → Update payments.status = "success"
      → Update user.subscriptionTier = "pro"
      → Update user.subscriptionExpiryDate
  → User diredirect ke /payment/success
```

> [!NOTE]
> Midtrans Snap JS script perlu di-load di `layout.jsx` atau di halaman pricing: `<Script src="https://app.sandbox.midtrans.com/snap/snap.js" />`

---

## 📊 Phase 5 — Dashboard UI

### Dashboard Overview (`/dashboard`)
- Total Projects, Total Tasks, Tasks Done hari ini, Tasks Overdue
- Recent activity (task terbaru diupdate)
- Quick create task

### Project List (`/dashboard/projects`)
- Grid card project dengan warna custom
- Badge jumlah task per project
- Tombol "New Project" (disable + upgrade banner jika Free & limit tercapai)

### Task Board (`/dashboard/projects/[id]`)
- **Kanban view** — 3 kolom: `Todo`, `In Progress`, `Done`
- **List view** — tabel dengan filter status & priority
- Drag & drop reorder (menggunakan `@dnd-kit/core`)
- Badge priority (low/medium/high) dengan warna

### Settings (`/dashboard/settings`)
- Info subscription saat ini (tier, expiry date)
- Tombol "Upgrade to Pro" (jika Free) 

---

## 🔒 Subscription Limits

| Fitur | Free | Pro |
|---|---|---|
| Jumlah Project | Maks 3 | Unlimited |
| Task per Project | Maks 10 | Unlimited |
| Due Date | ✅ | ✅ |
| Priority | ✅ | ✅ |
| Kanban View | ✅ | ✅ |
| Drag & Drop | ❌ | ✅ |
| Export (CSV) | ❌ | ✅ |

---

## ✅ Verification Plan

### Automated (Manual Testing per Phase)

1. **Phase 1 — Schema**
   ```bash
   cd server
   npx prisma migrate dev --name add_task_payment_schema
   npx prisma studio   # Buka browser, cek tabel projects/tasks/payments muncul
   ```

2. **Phase 2 — API dengan REST Client (Postman/Thunder Client)**
   - `POST /api/projects` → harus return 201 + data project
   - `POST /api/projects` ke-4 sebagai user Free → harus return 403 + pesan limit
   - `POST /api/payment/notification` dengan signature salah → harus return 400

3. **Phase 4 — Midtrans**
   - Gunakan **Midtrans Sandbox** (credential dari dashboard sandbox)
   - Buat order → pastikan `snapToken` muncul
   - Simulasikan payment success di Midtrans simulator
   - Cek DB: `payments.status = "success"` & `users.subscriptionTier = "pro"`

4. **Phase 5 — UI (Browser)**
   - Login sebagai user Free → buat 3 project → tombol "New Project" ke-4 harus disabled + muncul `upgrade-banner`
   - Login sebagai user Pro → buat project unlimited tanpa hambatan
   - Kanban drag & drop hanya bisa untuk user Pro

### Manual oleh User
- Testing flow payment end-to-end di Midtrans Sandbox
- Cek email reset password masih berfungsi setelah perubahan schema
- Verifikasi tampilan responsive di mobile

---

## 📦 Dependensi Tambahan

### Server
```bash
# tidak ada tambahan, semua sudah ada di boilerplate
```

### Client
```bash
cd client
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```
> Untuk fitur drag & drop kanban (Pro only)

---

## 🗓️ Urutan Eksekusi

```
Phase 1: Schema (Prisma)           ← mulai dari sini
Phase 2: Backend (CSR full)
Phase 3: Frontend layout & routing
Phase 4: Payment integration
Phase 5: Dashboard polish & limits
```
