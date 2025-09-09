// Standard API response types
export interface ApiError {
  error: string;
  statusCode: number;
  timestamp?: string;
}

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  key: string;
}
