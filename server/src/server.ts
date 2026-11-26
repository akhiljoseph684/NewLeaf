import app from './app.js';
import { ENV, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';

const startServer = async () => {
  try {
    // Validate environment configuration
    validateEnv();

    // Attempt database connection
    await connectDB();

    app.listen(ENV.PORT, () => {
      console.log(`[Server] New Leaf Interiors API is running on http://localhost:${ENV.PORT}`);
      console.log(`[Server] Health check: http://localhost:${ENV.PORT}/api/v1/health`);
    });
  } catch (error) {
    console.error('[Server Fatal] Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

