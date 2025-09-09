import { Router } from 'express';
import driversRouter from './drivers';
import scheduleRouter from './schedule';
import sessionsRouter from './sessions';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
router.use('/drivers', driversRouter);
router.use('/schedule', scheduleRouter);
router.use('/sessions', sessionsRouter);

export default router;
