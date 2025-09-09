import express, { Request, Response } from 'express';
import { Session, ISession } from '../models/Session';

const router = express.Router();

// GET /api/sessions - Get all sessions with optional filtering
router.get('/', async (req: Request, res: Response) => {
  try {
    const { 
      season, 
      sessionType, 
      circuit, 
      country,
      limit = 50,
      offset = 0,
      sortBy = 'season',
      sortOrder = 'desc'
    } = req.query;

    // Build query filter
    const filter: any = {};
    
    if (season) {
      filter.season = parseInt(season as string);
    }
    
    if (sessionType) {
      filter.sessionType = sessionType as string;
    }
    
    if (circuit) {
      filter.circuit = { $regex: new RegExp(circuit as string, 'i') };
    }
    
    if (country) {
      filter.country = { $regex: new RegExp(country as string, 'i') };
    }

    // Build sort object
    const sortObj: any = {};
    sortObj[sortBy as string] = sortOrder === 'asc' ? 1 : -1;
    
    // If sorting by season, add round as secondary sort
    if (sortBy === 'season') {
      sortObj.round = sortOrder === 'asc' ? 1 : -1;
    }

    console.log(`🔍 Sessions query - Filter:`, filter, `Sort:`, sortObj);

    // Execute query with pagination
    const sessions = await Session
      .find(filter)
      .sort(sortObj)
      .limit(parseInt(limit as string))
      .skip(parseInt(offset as string))
      .lean(); // Use lean() for better performance

    // Get total count for pagination
    const totalCount = await Session.countDocuments(filter);

    // Calculate pagination info
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);
    const hasMore = (offsetNum + sessions.length) < totalCount;

    console.log(`✅ Found ${sessions.length} sessions (${totalCount} total)`);

    // Return response with pagination metadata
    res.json({
      success: true,
      data: sessions,
      pagination: {
        total: totalCount,
        limit: limitNum,
        offset: offsetNum,
        count: sessions.length,
        hasMore
      },
      filters: {
        season: season || null,
        sessionType: sessionType || null,
        circuit: circuit || null,
        country: country || null
      }
    });

  } catch (error) {
    console.error('❌ Error fetching sessions:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch sessions'
    });
  }
});

// GET /api/sessions/:round - Get all sessions for a specific race round
router.get('/:round', async (req: Request, res: Response) => {
  try {
    const { round } = req.params;
    const { season = new Date().getFullYear() } = req.query;

    // Validate round parameter
    const roundNumber = parseInt(round);
    if (isNaN(roundNumber) || roundNumber < 1 || roundNumber > 30) {
      return res.status(400).json({
        success: false,
        error: 'Invalid round number',
        message: 'Round must be a number between 1 and 30'
      });
    }

    // Validate season parameter
    const seasonNumber = parseInt(season as string);
    if (isNaN(seasonNumber) || seasonNumber < 1950 || seasonNumber > 2050) {
      return res.status(400).json({
        success: false,
        error: 'Invalid season',
        message: 'Season must be a valid year between 1950 and 2050'
      });
    }

    console.log(`🔍 Fetching sessions for Season ${seasonNumber}, Round ${roundNumber}`);

    // Find all sessions for the specified season and round
    const sessions = await Session
      .find({ 
        season: seasonNumber, 
        round: roundNumber 
      })
      .sort({ sessionType: 1 }) // Sort by session type for consistent ordering
      .lean();

    if (sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No sessions found',
        message: `No sessions found for Season ${seasonNumber}, Round ${roundNumber}`,
        season: seasonNumber,
        round: roundNumber
      });
    }

    // Group sessions by type for easier frontend consumption
    const sessionsByType: Record<string, any> = {};
    let circuitInfo: {
      circuit: string;
      country: string;
      date: string;
      time: string;
    } | null = null;

    sessions.forEach(session => {
      sessionsByType[session.sessionType] = session;
      
      // Get circuit info from the first session (they should all be the same)
      if (!circuitInfo) {
        circuitInfo = {
          circuit: session.circuit,
          country: session.country,
          date: session.date,
          time: session.time
        };
      }
    });

    // Calculate some statistics
    const sessionTypes = Object.keys(sessionsByType);
    const totalDrivers = new Set(
      sessions.flatMap(session => session.results.map(result => result.driver))
    ).size;

    // Get race winner if race session exists
    const raceSession = sessionsByType['race'];
    const winner = raceSession ? 
      raceSession.results.find((result: any) => result.position === 1) : null;

    console.log(`✅ Found ${sessions.length} sessions for Round ${roundNumber}: ${sessionTypes.join(', ')}`);

    res.json({
      success: true,
      season: seasonNumber,
      round: roundNumber,
      circuit: circuitInfo,
      sessions: sessionsByType,
      sessionTypes,
      statistics: {
        totalSessions: sessions.length,
        totalDrivers,
        winner: winner ? {
          driver: winner.driver,
          lapTime: winner.lapTime,
          points: winner.points
        } : null
      }
    });

  } catch (error) {
    console.error('❌ Error fetching round sessions:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch round sessions'
    });
  }
});

// GET /api/sessions/season/:season - Get all sessions for a specific season
router.get('/season/:season', async (req: Request, res: Response) => {
  try {
    const { season } = req.params;
    const { sessionType, limit = 100 } = req.query;

    // Validate season parameter
    const seasonNumber = parseInt(season);
    if (isNaN(seasonNumber) || seasonNumber < 1950 || seasonNumber > 2050) {
      return res.status(400).json({
        success: false,
        error: 'Invalid season',
        message: 'Season must be a valid year between 1950 and 2050'
      });
    }

    // Build query
    const query: any = { season: seasonNumber };
    if (sessionType) {
      query.sessionType = sessionType as string;
    }

    console.log(`🔍 Fetching sessions for Season ${seasonNumber}`, query);

    const sessions = await Session
      .find(query)
      .sort({ round: 1, sessionType: 1 })
      .limit(parseInt(limit as string))
      .lean();

    // Group sessions by round
    const sessionsByRound: Record<number, any[]> = {};
    const circuits: Set<string> = new Set();
    const countries: Set<string> = new Set();

    sessions.forEach(session => {
      if (!sessionsByRound[session.round]) {
        sessionsByRound[session.round] = [];
      }
      sessionsByRound[session.round].push(session);
      circuits.add(session.circuit);
      countries.add(session.country);
    });

    console.log(`✅ Found ${sessions.length} sessions across ${Object.keys(sessionsByRound).length} rounds`);

    res.json({
      success: true,
      season: seasonNumber,
      totalSessions: sessions.length,
      totalRounds: Object.keys(sessionsByRound).length,
      sessionsByRound,
      summary: {
        circuits: Array.from(circuits),
        countries: Array.from(countries),
        sessionTypes: [...new Set(sessions.map(s => s.sessionType))]
      }
    });

  } catch (error) {
    console.error('❌ Error fetching season sessions:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch season sessions'
    });
  }
});

// GET /api/sessions/driver/:driverName - Get all sessions for a specific driver
router.get('/driver/:driverName', async (req: Request, res: Response) => {
  try {
    const { driverName } = req.params;
    const { season, sessionType, limit = 50 } = req.query;

    // Build query to find sessions containing the driver
    const query: any = { 'results.driver': { $regex: new RegExp(driverName, 'i') } };
    
    if (season) {
      query.season = parseInt(season as string);
    }
    
    if (sessionType) {
      query.sessionType = sessionType as string;
    }

    console.log(`🔍 Fetching sessions for driver: ${driverName}`, query);

    const sessions = await Session
      .find(query)
      .sort({ season: -1, round: 1 })
      .limit(parseInt(limit as string))
      .lean();

    // Extract driver-specific results
    const driverResults = sessions.map(session => {
      const driverResult = session.results.find(
        result => result.driver.toLowerCase().includes(driverName.toLowerCase())
      );
      
      return {
        season: session.season,
        round: session.round,
        sessionType: session.sessionType,
        circuit: session.circuit,
        country: session.country,
        date: session.date,
        result: driverResult
      };
    });

    console.log(`✅ Found ${driverResults.length} sessions for driver ${driverName}`);

    res.json({
      success: true,
      driver: driverName,
      totalSessions: driverResults.length,
      sessions: driverResults
    });

  } catch (error) {
    console.error('❌ Error fetching driver sessions:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to fetch driver sessions'
    });
  }
});

export default router;
