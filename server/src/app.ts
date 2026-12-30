// Updated server/app.ts with proper session placement, helmet import, settingsRoutes import, and admin route mounts.
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config();

import morgan from 'morgan';
import { ENV } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Route imports
import projectRoutes from './modules/projects/project.routes.js';
import serviceRoutes from './modules/services/service.routes.js';
import roomTypeRoutes from './modules/roomTypes/roomType.routes.js';
import galleryRoutes from './modules/gallery/gallery.routes.js';
import enquiryRoutes from './modules/enquiries/enquiry.routes.js';
import settingsRoutes from './modules/settings/settings.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import adminProjectRoutes from './modules/admin/projects.routes.js';
import adminServiceRoutes from './modules/admin/services.routes.js';
import adminRoomTypeRoutes from './modules/admin/roomTypes.routes.js';
import adminGalleryRoutes from './modules/admin/gallery.routes.js';
import adminEnquiryRoutes from './modules/admin/enquiries.routes.js';
import adminSettingsRoutes from './modules/admin/settings.routes.js';
import adminUserRoutes from './modules/admin/users.routes.js';
import adminDashboardRoutes from './modules/admin/dashboard.routes.js';
import adminMediaRoutes from './modules/admin/media.routes.js';
import adminComparisonRoutes from './modules/admin/comparisons.routes.js';
import adminReelRoutes from './modules/admin/reels.routes.js';
import comparisonRoutes from './modules/comparisons/comparison.routes.js';
import reelRoutes from './modules/reels/reel.routes.js';
import reviewRoutes from './modules/reviews/reviews.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import whatsappRoutes from './modules/whatsapp/whatsapp.routes.js';

const app: Application = express();

// Trust reverse proxy (AWS ALB / Cloudflare)
app.set('trust proxy', 1);

// 60-day session lifetime constants
export const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000; // 5,184,000,000 ms
export const SIXTY_DAYS_SECONDS = 60 * 24 * 60 * 60; // 5,184,000 seconds
export const SESSION_COOKIE_NAME = ENV.SESSION_NAME || 'newleaf.admin.sid';

export const getCookieDomain = (): string | undefined => {
  if (ENV.COOKIE_DOMAIN) return ENV.COOKIE_DOMAIN;
  if (ENV.NODE_ENV === 'production') return '.newleaf-interior.in';
  return undefined; // Localhost development
};

// Reusable MongoDB session store leveraging existing Mongoose connection
const mongoStore = MongoStore.create({
  clientPromise: mongoose.connection.asPromise().then((conn) => conn.getClient() as any),
  collectionName: 'admin_sessions',
  ttl: SIXTY_DAYS_SECONDS,
  autoRemove: 'native', // Native MongoDB TTL index cleanup
  touchAfter: 0, // Strict absolute expiration without rolling extensions on access
});

// Session configuration with connect-mongo
app.use(
  session({
    name: SESSION_COOKIE_NAME,
    secret: ENV.SESSION_SECRET || 'change-me',
    resave: false,
    saveUninitialized: false,
    store: mongoStore,
    rolling: false, // Strict absolute expiration from initial login
    cookie: {
      httpOnly: true,
      maxAge: SIXTY_DAYS_MS,
      sameSite: 'lax',
      secure: ENV.NODE_ENV === 'production',
      domain: getCookieDomain(),
      path: '/',
    },
  })
);

// Absolute 60-day session expiration enforcement middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.session && (req.session as any).userId) {
    const sess = req.session as any;
    const now = Date.now();

    // Check if session has reached or exceeded original 60-day absolute expiration
    if (!sess.absoluteExpiresAt || now >= sess.absoluteExpiresAt) {
      req.session.destroy(() => {});
      res.clearCookie(SESSION_COOKIE_NAME, {
        path: '/',
        domain: getCookieDomain(),
        httpOnly: true,
        secure: ENV.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      return res.status(401).json({
        message: 'Session has expired (60-day absolute limit reached). Please log in again.',
        code: 'SESSION_EXPIRED',
      });
    }

    // Keep cookie expiration and MongoDB document TTL strictly aligned with absoluteExpiresAt
    const remainingMs = sess.absoluteExpiresAt - now;
    req.session.cookie.expires = new Date(sess.absoluteExpiresAt);
    req.session.cookie.maxAge = Math.max(0, remainingMs);
  }
  next();
});

// Security HTTP headers
app.use(helmet());

// CORS Configuration
const allowedOrigins = [
  ENV.CLIENT_ORIGIN,
  ENV.ADMIN_ORIGIN,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'https://newleaf-interior.in',
  'https://www.newleaf-interior.in',
  'https://admin.newleaf-interior.in',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Logging
if (ENV.NODE_ENV !== 'test') {
  app.use(morgan(ENV.NODE_ENV === 'development' ? 'dev' : 'combined'));
}

// Body parsing with size limits
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Apply rate limiting to all /api/v1 routes
app.use('/api/v1', apiLimiter);

// Health check endpoint
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'New Leaf Interiors API',
    version: '1.0.0',
    environment: ENV.NODE_ENV,
  });
});

// Mount public modules
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/room-types', roomTypeRoutes);
app.use('/api/v1/gallery', galleryRoutes);
app.use('/api/v1/enquiries', enquiryRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/comparisons', comparisonRoutes);
app.use('/api/v1/reels', reelRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/whatsapp', whatsappRoutes);

// Mount auth and admin routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/notifications', notificationRoutes);
app.use('/api/v1/admin/projects', adminProjectRoutes);
app.use('/api/v1/admin/services', adminServiceRoutes);
app.use('/api/v1/admin/room-types', adminRoomTypeRoutes);
app.use('/api/v1/admin/gallery', adminGalleryRoutes);
app.use('/api/v1/admin/enquiries', adminEnquiryRoutes);
app.use('/api/v1/admin/settings', adminSettingsRoutes);
app.use('/api/v1/admin/users', adminUserRoutes);
app.use('/api/v1/admin/dashboard', adminDashboardRoutes);
app.use('/api/v1/admin/media', adminMediaRoutes);
app.use('/api/v1/admin/comparisons', adminComparisonRoutes);
app.use('/api/v1/admin/reels', adminReelRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;


