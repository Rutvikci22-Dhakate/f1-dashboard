import { Router, Request, Response, NextFunction } from 'express';
import { ergastService } from '../services/ergastApi';
import { cacheService } from '../services/cacheService';

const router = Router();

// GET /api/drivers - Get all current season drivers
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cacheKey = 'f1:drivers:current';
    
    // Check cache first
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      console.log('Returning cached drivers data');
      return res.json(cachedData);
    }
    
    console.log('Fetching fresh drivers data from Ergast API');
    
    // Fetch from Ergast API
    const driversData = await ergastService.getCurrentDrivers();
    
    // Cache for 24 hours (driver list rarely changes)
    cacheService.set(cacheKey, driversData, 24 * 60 * 60);
    
    res.json(driversData);
  } catch (error) {
    next(error);
  }
});

// GET /api/drivers/:driverId - Get specific driver information
router.get('/:driverId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { driverId } = req.params;
    const cacheKey = `f1:driver:${driverId}`;
    
    // Check cache first
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      console.log(`Returning cached data for driver ${driverId}`);
      return res.json(cachedData);
    }
    
    console.log(`Fetching fresh data for driver ${driverId} from Ergast API`);
    
    // Fetch from Ergast API
    const driverData = await ergastService.getDriverById(driverId);
    
    // Check if driver exists
    if (driverData.MRData.DriverTable.Drivers.length === 0) {
      return res.status(404).json({
        error: `Driver with ID '${driverId}' not found`,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }
    
    // Cache for 24 hours (driver info rarely changes)
    cacheService.set(cacheKey, driverData, 24 * 60 * 60);
    
    res.json(driverData);
  } catch (error) {
    next(error);
  }
});

// GET /api/drivers/:driverId/results - Get driver's race results for current season
router.get('/:driverId/results', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { driverId } = req.params;
    const cacheKey = `f1:driver:${driverId}:results`;
    
    // Check cache first
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      console.log(`Returning cached results for driver ${driverId}`);
      return res.json(cachedData);
    }
    
    console.log(`Fetching fresh results for driver ${driverId} from Ergast API`);
    
    // Fetch from Ergast API
    const resultsData = await ergastService.getDriverResults(driverId);
    
    // Cache for 6 hours (results change after races)
    cacheService.set(cacheKey, resultsData, 6 * 60 * 60);
    
    res.json(resultsData);
  } catch (error) {
    next(error);
  }
});

export default router;
