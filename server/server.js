import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './src/config/db.js';
import { UPLOAD_ROOT } from './src/middleware/upload.js';
import { apiLimiter } from './src/middleware/rateLimit.js';
import { notFound, errorHandler } from './src/middleware/error.js';
import publicRoutes from './src/routes/public.routes.js';
import authRoutes from './src/routes/auth.routes.js';
import adminRoutes from './src/routes/admin.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;
const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  console.error('JWT_SECRET is missing or too short (min 24 chars). Check server/.env');
  process.exit(1);
}

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // allow client origin to load /uploads
app.use(cors({ origin: origins, credentials: true, exposedHeaders: ['Content-Language'] }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use('/uploads', express.static(UPLOAD_ROOT, { maxAge: '7d', index: false }));
app.get('/api/health', (req, res) => res.json({ success: true, uptime: process.uptime() }));

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(PORT, () => console.log(`API ready on http://localhost:${PORT}`)))
  .catch((err) => { console.error('Startup failed:', err.message); process.exit(1); });
