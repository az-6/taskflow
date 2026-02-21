const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const _helmet = require('helmet');
const _rateLimit = require('express-rate-limit');
const compression = require('compression');

// Support both ESM default export and CJS export
const helmet = _helmet.default || _helmet;
const rateLimit = _rateLimit.default || _rateLimit;

const prisma = require('./config/db');
const { authHandler } = require('./config/auth');
const { startCronJobs } = require('./cron');

// Routes
const projectRoutes = require('./routes/project.routes');
const taskRoutes = require('./routes/task.routes');
const paymentRoutes = require('./routes/payment.routes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ⬇️ WAJIB, karena pakai nginx reverse proxy
app.set('trust proxy', 1);

// Connect Database (Prisma connects lazily on first query)
prisma.$connect()
    .then(() => console.log('MySQL Connected via Prisma'))
    .catch((err) => {
        console.error('Database connection error:', err);
        process.exit(1);
    });

// Security Middleware
app.use(helmet());
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Performance Middleware
app.use(compression());

// Core Middleware
app.use(cors({
    origin: `${process.env.CLIENT_URL}`,
    credentials: true,
}));
// ⚠️ express.json() dipasang SETELAH auth handler agar tidak mengkonsumsi body duluan
// Lihat: https://www.better-auth.com/docs/integrations/express
app.use(express.json());

// Health Check
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Task Management API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
    });
});

// ── Auth Routes (Strict Rate Limit) ──────────────────
// ⚠️ MUST be BEFORE express.json() — toNodeHandler reads raw body itself
// ⚠️ Express v5 wildcard syntax: {*any}
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many login attempts, please try again later.',
});
app.all('/api/auth/{*any}', authLimiter, authHandler);

// ── API Routes ────────────────────────────────────────
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/payment', paymentRoutes);

// ── Global Error Handler ──────────────────────────────
app.use((err, req, res, next) => {
    console.error('[ERROR]', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on Port ${PORT}`);
    startCronJobs();
});
