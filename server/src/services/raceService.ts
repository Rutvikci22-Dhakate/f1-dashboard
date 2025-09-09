import { Race, IRace } from '../models/Race';
import { MongoRace, CreateRaceInput, ErgastScheduleResponse } from '../types/ergast';

export class RaceService {
  
  // Get all races for current season (2024)
  async getCurrentSeasonRaces(season: number = 2024): Promise<IRace[]> {
    try {
      const races = await Race.find({ season })
        .sort({ round: 1 }) // Sort by round number
        .exec();
      
      return races;
    } catch (error) {
      console.error('Error fetching races from database:', error);
      throw new Error('Failed to fetch races from database');
    }
  }

  // Create a new race
  async createRace(raceData: CreateRaceInput): Promise<IRace> {
    try {
      const race = new Race({
        season: raceData.season || 2024,
        round: raceData.round,
        raceName: raceData.raceName,
        circuit: raceData.circuit,
        date: raceData.date,
        time: raceData.time,
      });

      const savedRace = await race.save();
      return savedRace;
    } catch (error) {
      console.error('Error creating race:', error);
      
      // Handle duplicate key error
      if ((error as any).code === 11000) {
        throw new Error(`Race already exists for season ${raceData.season || 2024}, round ${raceData.round}`);
      }
      
      throw new Error('Failed to create race');
    }
  }

  // Convert MongoDB races to Ergast API format for frontend compatibility
  convertToErgastFormat(races: IRace[]): ErgastScheduleResponse {
    const convertedRaces = races.map(race => ({
      raceName: race.raceName,
      Circuit: {
        circuitName: race.circuit.circuitName,
        Location: {
          locality: race.circuit.location.locality,
          country: race.circuit.location.country,
        },
      },
      date: race.date,
      time: race.time,
      round: race.round,
    }));

    return {
      MRData: {
        RaceTable: {
          Races: convertedRaces,
        },
      },
    };
  }

  // Bulk insert races (useful for initial data loading)
  async createMultipleRaces(racesData: CreateRaceInput[]): Promise<IRace[]> {
    try {
      const races = racesData.map(raceData => ({
        season: raceData.season || 2024,
        round: raceData.round,
        raceName: raceData.raceName,
        circuit: raceData.circuit,
        date: raceData.date,
        time: raceData.time,
      }));

      const savedRaces = await Race.insertMany(races);
      return savedRaces;
    } catch (error) {
      console.error('Error creating multiple races:', error);
      throw new Error('Failed to create multiple races');
    }
  }

  // Get race count for a season
  async getRaceCount(season: number = 2024): Promise<number> {
    try {
      const count = await Race.countDocuments({ season });
      return count;
    } catch (error) {
      console.error('Error counting races:', error);
      throw new Error('Failed to count races');
    }
  }
}

// Export singleton instance
export const raceService = new RaceService();
