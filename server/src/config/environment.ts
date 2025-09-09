import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 4000,
  ergastApiBase: 'http://ergast.com/api/f1',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  cacheDefaultTTL: parseInt(process.env.CACHE_DEFAULT_TTL || '3600'), // 1 hour default
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/f1-dashboard',
};
