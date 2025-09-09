import app from './app';
import { config } from './config/environment';
import { dbConnection } from './config/database';

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await dbConnection.connect();

    const server = app.listen(config.port, () => {
      console.log('🏎️  F1 Dashboard Backend Server Started!');
      console.log('=====================================');
      console.log(`📍 Server running on: http://localhost:${config.port}`);
      console.log(`🌍 Environment: ${config.nodeEnv}`);
      console.log(`🔗 CORS origin: ${config.corsOrigin}`);
      console.log(`🗄️  Database status: ${dbConnection.getConnectionStatus()}`);
      console.log('📋 Available endpoints:');
      console.log(`   GET  /api/health`);
      console.log(`   GET  /api/schedule`);
      console.log(`   POST /api/schedule (admin)`);
      console.log(`   GET  /api/drivers`);
      console.log(`   GET  /api/drivers/:driverId`);
      console.log(`   GET  /api/drivers/:driverId/results`);
      console.log(`   GET  /api/sessions`);
      console.log(`   GET  /api/sessions/:round`);
      console.log(`   GET  /api/sessions/season/:season`);
      console.log(`   GET  /api/sessions/driver/:driverName`);
      console.log('=====================================');
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      console.log('Shutting down gracefully...');
      
      // Close server first
      server.close(async () => {
        console.log('HTTP server closed.');
        
        // Then disconnect from database
        try {
          await dbConnection.disconnect();
        } catch (error) {
          console.error('Error disconnecting from database:', error);
        }
        
        console.log('Server shutdown complete.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
