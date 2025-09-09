import express from 'express';
import { corsMiddleware } from './middleware/cors';
import { errorHandler } from './middleware/errorHandler';
import apiRoutes from './routes/index';
import { config } from './config/environment';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(corsMiddleware);

// Request logging in development
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'F1 Dashboard Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      schedule: '/api/schedule',
      drivers: '/api/drivers',
      driverById: '/api/drivers/:driverId',
      driverResults: '/api/drivers/:driverId/results',
    },
    documentation: 'See README-backend-worklog.md for full API documentation',
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
