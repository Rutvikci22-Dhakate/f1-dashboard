import { Router, Request, Response, NextFunction } from 'express';
import { csvParser } from '../services/csvParser';
import { cacheService } from '../services/cacheService';

const router = Router();

// GET /api/schedule - Get race schedule from CSV file
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cacheKey = 'f1:schedule:csv';
    
    // Check cache first
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      console.log('Returning cached CSV schedule data');
      return res.json(cachedData);
    }
    
    console.log('Loading and parsing CSV schedule file...');
    
    // Parse and validate CSV
    const validationResult = csvParser.parseAndValidate();

    if (!validationResult.isValid) {
      console.error('❌ CSV validation failed:', validationResult.errors);
      // Log error but don't crash - return empty schedule
      return res.json({
        MRData: {
          RaceTable: {
            season: "2025",
            Races: []
          }
        },
        error: 'CSV validation failed',
        errors: validationResult.errors
      });
    }

    if (!validationResult.data || validationResult.data.length === 0) {
      console.log('⚠️ No schedule data found in CSV');
      return res.json({
        MRData: {
          RaceTable: {
            season: "2025",
            Races: []
          }
        }
      });
    }

    // Group sessions by round to create race structure
    const raceMap = new Map<number, any>();
    
    validationResult.data.forEach(row => {
      if (!raceMap.has(row.round)) {
        raceMap.set(row.round, {
          round: row.round.toString(),
          raceName: row.GrandPrix,
          Circuit: {
            circuitName: row.circuit,
            Location: {
              country: 'TBD'
            }
          },
          sessions: []
        });
      }
      
      const race = raceMap.get(row.round);
      race.sessions.push({
        session: row.session,
        date: row.datetimeUTC.split('T')[0],
        time: row.datetimeUTC.split('T')[1].replace('Z', ''),
        dateTime: row.datetimeUTC
      });
    });

    // Convert to array and sort by round
    const races = Array.from(raceMap.values()).sort((a, b) => parseInt(a.round) - parseInt(b.round));

    // Set main race date/time for each race
    races.forEach(race => {
      const raceSession = race.sessions.find((s: any) => s.session === 'Race');
      if (raceSession) {
        race.date = raceSession.date;
        race.time = raceSession.time;
      }
    });

    const scheduleResponse = {
      MRData: {
        RaceTable: {
          season: "2025",
          Races: races
        }
      }
    };
    
    // Cache for 30 minutes
    cacheService.set(cacheKey, scheduleResponse, 30 * 60);
    
    console.log(`✅ Successfully loaded ${races.length} races from CSV with ${validationResult.data.length} total sessions`);
    res.json(scheduleResponse);
  } catch (error) {
    console.error('❌ Error loading CSV schedule:', error);
    // Don't crash server - return empty schedule
    res.json({
      MRData: {
        RaceTable: {
          season: "2025",
          Races: []
        }
      },
      error: 'Failed to load CSV schedule'
    });
  }
});

export default router;