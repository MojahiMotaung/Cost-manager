import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger } from './utils/logger';
import { metricsMiddleware } from './middleware/metrics.middleware';
import { connectRedis } from './db/redis';
import { initializeIndex } from './db/elasticsearch';
import searchRoutes from './routes/search.routes';
import reportRoutes from './routes/report.routes';
import healthRoutes from './routes/health.routes';
import metricsRoutes from './routes/metrics.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(metricsMiddleware);

// Routes
app.use('/search', searchRoutes);
app.use('/reports', reportRoutes);
app.use('/', healthRoutes);
app.use('/metrics', metricsRoutes);

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// Initialize connections
const start = async (): Promise<void> => {
  try {
    await connectRedis();
    await initializeIndex();
    
    // Start server
    app.listen(PORT, () => {
      logger.info('Search Service started', { port: PORT, env: process.env.NODE_ENV });
    });
  } catch (error) {
    logger.error('Failed to start service', { error });
    process.exit(1);
  }
};

start();

export default app;
