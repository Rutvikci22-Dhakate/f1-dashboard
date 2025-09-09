import mongoose, { Document, Schema } from 'mongoose';

// Interface for individual result within a session
interface IResult {
  driver: string;
  position: number;
  lapTime: string;
  points: number;
}

// Interface for Session document
export interface ISession extends Document {
  season: number;
  round: number;
  sessionType: string; // 'race', 'qualifying', 'practice1', 'practice2', 'practice3', 'sprint'
  circuit: string;
  country: string;
  date: string; // ISO date string format
  time: string; // HH:MM format
  results: IResult[];
  createdAt: Date;
  updatedAt: Date;
}

// Result schema for nested results array
const ResultSchema = new Schema<IResult>({
  driver: {
    type: String,
    required: true,
    trim: true
  },
  position: {
    type: Number,
    required: true,
    min: 1
  },
  lapTime: {
    type: String,
    required: true,
    trim: true
  },
  points: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  }
}, { _id: false }); // Disable _id for subdocuments

// Main Session schema
const SessionSchema = new Schema<ISession>({
  season: {
    type: Number,
    required: true,
    min: 1950, // First F1 season
    max: 2050,
    index: true
  },
  round: {
    type: Number,
    required: true,
    min: 1,
    max: 30, // Maximum possible rounds in a season
    index: true
  },
  sessionType: {
    type: String,
    required: true,
    enum: ['race', 'qualifying', 'practice1', 'practice2', 'practice3', 'sprint'],
    lowercase: true,
    trim: true,
    index: true
  },
  circuit: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  country: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD format validation
    index: true
  },
  time: {
    type: String,
    required: true,
    match: /^\d{2}:\d{2}$/, // HH:MM format validation
  },
  results: {
    type: [ResultSchema],
    required: true,
    validate: {
      validator: function(results: IResult[]) {
        return results.length > 0;
      },
      message: 'Session must have at least one result'
    }
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt automatically
  collection: 'sessions'
});

// Compound indexes for efficient queries
SessionSchema.index({ season: 1, round: 1, sessionType: 1 }, { unique: true });
SessionSchema.index({ season: 1, sessionType: 1 });
SessionSchema.index({ date: 1, sessionType: 1 });
SessionSchema.index({ 'results.driver': 1 });

// Virtual for session identifier
SessionSchema.virtual('sessionId').get(function() {
  return `${this.season}-R${this.round}-${this.sessionType}`;
});

// Static methods for common queries
SessionSchema.statics.findBySeasonAndRound = function(season: number, round: number) {
  return this.find({ season, round }).sort({ sessionType: 1 });
};

SessionSchema.statics.findByDriver = function(driverName: string) {
  return this.find({ 'results.driver': driverName }).sort({ season: -1, round: 1 });
};

SessionSchema.statics.findBySessionType = function(sessionType: string, season?: number) {
  const query: any = { sessionType };
  if (season) query.season = season;
  return this.find(query).sort({ season: -1, round: 1 });
};

// Instance methods
SessionSchema.methods.getDriverResult = function(driverName: string): IResult | null {
  return this.results.find((result: IResult) => result.driver === driverName) || null;
};

SessionSchema.methods.getWinner = function(): IResult | null {
  return this.results.find((result: IResult) => result.position === 1) || null;
};

SessionSchema.methods.getPodiumFinishers = function(): IResult[] {
  return this.results.filter((result: IResult) => result.position <= 3)
    .sort((a: IResult, b: IResult) => a.position - b.position);
};

// Pre-save middleware for data validation
SessionSchema.pre('save', function(next) {
  // Ensure results are sorted by position
  const sortedResults = [...this.results].sort((a: any, b: any) => a.position - b.position);
  this.results = sortedResults;
  
  // Validate unique positions within results
  const positions = this.results.map((result: any) => result.position);
  const uniquePositions = new Set(positions);
  
  if (positions.length !== uniquePositions.size) {
    next(new Error('Duplicate positions found in results'));
  } else {
    next();
  }
});

// Export the model
export const Session = mongoose.model<ISession>('Session', SessionSchema);

// Export types for use in other files
export type { IResult };
