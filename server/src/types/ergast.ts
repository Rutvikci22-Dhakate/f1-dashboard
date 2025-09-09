// Ergast API response types
export interface Driver {
  driverId: string;
  permanentNumber?: string;
  code: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  nationality: string;
}

export interface Race {
  raceName: string;
  Circuit: {
    circuitName: string;
    Location: {
      locality: string;
      country: string;
    };
  };
  date: string;
  time?: string;
  round: string;
}

// MongoDB Race type (matches our Mongoose model)
export interface MongoRace {
  season: number;
  round: string;
  raceName: string;
  circuit: {
    circuitName: string;
    location: {
      locality: string;
      country: string;
    };
  };
  date: string;
  time?: string;
}

// Input type for creating new races
export interface CreateRaceInput {
  season?: number; // Optional, defaults to 2024
  round: string;
  raceName: string;
  circuit: {
    circuitName: string;
    location: {
      locality: string;
      country: string;
    };
  };
  date: string;
  time?: string;
}

export interface Result {
  position: string;
  positionText: string;
  points: string;
  Race: {
    raceName: string;
    round: string;
    date: string;
  };
  Constructor: {
    name: string;
    constructorId: string;
  };
}

// Ergast API response wrappers
export interface ErgastDriversResponse {
  MRData: {
    DriverTable: {
      Drivers: Driver[];
    };
  };
}

export interface ErgastScheduleResponse {
  MRData: {
    RaceTable: {
      Races: Race[];
    };
  };
}

export interface ErgastResultsResponse {
  MRData: {
    RaceTable: {
      Races: Array<{
        Results: Result[];
      }>;
    };
  };
}
