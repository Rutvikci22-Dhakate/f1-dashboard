# F1 Dashboard Backend

A Node.js/Express/TypeScript backend API that proxies and caches F1 data from the Ergast Developer API.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/schedule` - Current season race schedule
- `GET /api/drivers` - All current season drivers
- `GET /api/drivers/:driverId` - Specific driver information
- `GET /api/drivers/:driverId/results` - Driver's race results

## Environment Variables

Copy `.env.example` to `.env` and modify as needed:

```bash
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
CACHE_DEFAULT_TTL=3600
```

## Development

The server runs on `http://localhost:3001` by default and allows CORS requests from the frontend on `http://localhost:3000`.

All API responses are cached using an in-memory cache with appropriate TTL values:
- Schedule: 24 hours (rarely changes)
- Drivers: 24 hours (rarely changes) 
- Driver results: 6 hours (updated after races)

## Architecture

```
src/
├── app.ts              # Express app setup
├── server.ts           # Server startup
├── config/
│   └── environment.ts  # Environment configuration
├── middleware/
│   ├── cors.ts         # CORS setup
│   └── errorHandler.ts # Error handling
├── services/
│   ├── ergastApi.ts    # Ergast API client
│   └── cacheService.ts # Cache management
├── routes/
│   ├── index.ts        # Route registry
│   ├── drivers.ts      # Driver endpoints
│   └── schedule.ts     # Schedule endpoints
└── types/
    ├── ergast.ts       # Ergast API types
    └── responses.ts    # Response types
```
