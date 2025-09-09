import mongoose, { Document, Schema } from 'mongoose';

// Interface for Race document
export interface IRace extends Document {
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
  createdAt?: Date;
  updatedAt?: Date;
}

// Mongoose schema for Race
const RaceSchema: Schema = new Schema(
  {
    season: {
      type: Number,
      required: true,
      default: 2024,
    },
    round: {
      type: String,
      required: true,
    },
    raceName: {
      type: String,
      required: true,
    },
    circuit: {
      circuitName: {
        type: String,
        required: true,
      },
      location: {
        locality: {
          type: String,
          required: true,
        },
        country: {
          type: String,
          required: true,
        },
      },
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true, // Automatically add createdAt and updatedAt
  }
);

// Create indexes for better query performance
RaceSchema.index({ season: 1, round: 1 }, { unique: true }); // Ensure unique season+round combination
RaceSchema.index({ season: 1 });
RaceSchema.index({ date: 1 });

// Export the model
export const Race = mongoose.model<IRace>('Race', RaceSchema);
