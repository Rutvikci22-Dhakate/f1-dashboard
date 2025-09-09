import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types/responses';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  // Default error response
  const apiError: ApiError = {
    error: 'Internal server error',
    statusCode: 500,
    timestamp: new Date().toISOString(),
  };

  // Handle specific error types
  if (error.message.includes('Failed to fetch')) {
    apiError.statusCode = 503;
    apiError.error = 'Service temporarily unavailable';
  } else if (error.message.includes('not found')) {
    apiError.statusCode = 404;
    apiError.error = 'Resource not found';
  } else if (error.message.includes('timeout')) {
    apiError.statusCode = 408;
    apiError.error = 'Request timeout';
  }

  res.status(apiError.statusCode).json(apiError);
};
