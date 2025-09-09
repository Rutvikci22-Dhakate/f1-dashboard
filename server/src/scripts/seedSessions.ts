import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import { Session, ISession, IResult } from '../models/Session';
import { dbConnection } from '../config/database';

interface JsonRecord {
  season: number;
  round: number;
  sessionType: string;
  circuit: string;
  country: string;
  date: string;
  time: string;
  driver: string;
  position: number;
  lapTime: string;
  points: number;
}

interface GroupedSession {
  season: number;
  round: number;
  sessionType: string;
  circuit: string;
  country: string;
  date: string;
  time: string;
  results: IResult[];
}

async function seedSessions(): Promise<void> {
  try {
    console.log('🏁 Starting F1 Sessions seeding process...');
    
    // Connect to MongoDB
    await dbConnection.connect();
    
    // Read the JSON file
    const jsonFilePath = path.resolve(__dirname, '../../data/f1_races.json');
    console.log(`📄 Reading JSON data from: ${jsonFilePath}`);
    
    if (!fs.existsSync(jsonFilePath)) {
      console.error('❌ JSON file not found:', jsonFilePath);
      console.log('💡 Please run the CSV to JSON conversion first: npm run convert-csv');
      process.exit(1);
    }
    
    const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8')) as JsonRecord[];
    console.log(`✅ Successfully read ${jsonData.length} records from JSON`);
    
    // Group records by session (season + round + sessionType)
    console.log('🔄 Grouping records by session...');
    const sessionGroups = new Map<string, GroupedSession>();
    
    jsonData.forEach(record => {
      const sessionKey = `${record.season}-${record.round}-${record.sessionType}`;
      
      if (!sessionGroups.has(sessionKey)) {
        sessionGroups.set(sessionKey, {
          season: record.season,
          round: record.round,
          sessionType: record.sessionType,
          circuit: record.circuit,
          country: record.country,
          date: record.date,
          time: record.time,
          results: []
        });
      }
      
      const session = sessionGroups.get(sessionKey)!;
      session.results.push({
        driver: record.driver,
        position: record.position,
        lapTime: record.lapTime,
        points: record.points
      });
    });
    
    console.log(`✅ Grouped into ${sessionGroups.size} unique sessions`);
    
    // Clear existing data (idempotency)
    console.log('🧹 Clearing existing session data...');
    const deleteResult = await Session.deleteMany({});
    console.log(`✅ Removed ${deleteResult.deletedCount} existing sessions`);
    
    // Convert grouped data to Session documents
    const sessionDocuments: any[] = [];
    sessionGroups.forEach(session => {
      // Sort results by position
      session.results.sort((a, b) => a.position - b.position);
      
      sessionDocuments.push({
        season: session.season,
        round: session.round,
        sessionType: session.sessionType,
        circuit: session.circuit,
        country: session.country,
        date: session.date,
        time: session.time,
        results: session.results
      });
    });
    
    // Insert sessions into MongoDB
    console.log('💾 Inserting sessions into MongoDB...');
    const insertResult = await Session.insertMany(sessionDocuments);
    console.log(`✅ Successfully inserted ${insertResult.length} sessions`);
    
    // Display summary statistics
    console.log('\n📊 Seeding Summary:');
    console.log('=====================================');
    
    const totalResults = sessionDocuments.reduce((sum, session) => sum + session.results.length, 0);
    console.log(`📝 Total Records Processed: ${jsonData.length}`);
    console.log(`🏁 Sessions Created: ${insertResult.length}`);
    console.log(`👨‍💼 Driver Results: ${totalResults}`);
    
    // Show breakdown by session type
    const sessionTypeCounts = new Map<string, number>();
    sessionDocuments.forEach(session => {
      const count = sessionTypeCounts.get(session.sessionType) || 0;
      sessionTypeCounts.set(session.sessionType, count + 1);
    });
    
    console.log('\n📋 Sessions by Type:');
    sessionTypeCounts.forEach((count, type) => {
      console.log(`   ${type}: ${count} sessions`);
    });
    
    // Show seasons and circuits
    const seasons = [...new Set(sessionDocuments.map(s => s.season))].sort();
    const circuits = [...new Set(sessionDocuments.map(s => s.circuit))];
    
    console.log(`\n🏎️  Seasons: ${seasons.join(', ')}`);
    console.log(`🏁 Circuits: ${circuits.length} unique circuits`);
    
    // Test some queries to verify data integrity
    console.log('\n🔍 Verifying Data Integrity:');
    
    const raceCount = await Session.countDocuments({ sessionType: 'race' });
    const qualifyingCount = await Session.countDocuments({ sessionType: 'qualifying' });
    const practiceCount = await Session.countDocuments({ sessionType: { $regex: /^practice/ } });
    
    console.log(`   Race sessions: ${raceCount}`);
    console.log(`   Qualifying sessions: ${qualifyingCount}`);
    console.log(`   Practice sessions: ${practiceCount}`);
    
    // Test a sample query
    const sampleSession = await Session.findOne({ sessionType: 'race' }) as any;
    if (sampleSession) {
      const winner = sampleSession.getWinner();
      console.log(`   Sample race winner: ${winner?.driver} (Position ${winner?.position})`);
    }
    
    console.log('\n🎯 Seeding completed successfully!');
    console.log('=====================================');
    
  } catch (error) {
    console.error('❌ Error during seeding process:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the seeding if this script is executed directly
if (require.main === module) {
  seedSessions().catch(console.error);
}

export { seedSessions };
