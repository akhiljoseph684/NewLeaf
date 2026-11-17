import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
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

const app: Application = express();

// Security HTTP headers
app.use(helmet());

// CORS Configuration
const allowedOrigins = [
  ENV.CLIENT_ORIGIN,
  ENV.ADMIN_ORIGIN,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://newleaf-interior.in',
  'https://www.newleaf-interior.in',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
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

// Mount modules
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/room-types', roomTypeRoutes);
app.use('/api/v1/gallery', galleryRoutes);
app.use('/api/v1/enquiries', enquiryRoutes);
app.use('/api/v1/settings', settingsRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

