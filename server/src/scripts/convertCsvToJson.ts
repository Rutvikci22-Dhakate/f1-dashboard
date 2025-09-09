import csvtojson from 'csvtojson';
import * as fs from 'fs';
import * as path from 'path';

interface F1RaceData {
  season: string;
  round: string;
  sessionType: string;
  circuit: string;
  country: string;
  date: string;
  time: string;
  driver: string;
  position: string;
  lapTime: string;
  points: string;
}

async function convertCsvToJson(): Promise<void> {
  try {
    // Use relative paths from the script location
    const csvFilePath = path.resolve(__dirname, '../../data/f1_races.csv');
    const jsonFilePath = path.resolve(__dirname, '../../data/f1_races.json');

    console.log('🏁 Starting CSV to JSON conversion...');
    console.log(`📄 Reading from: ${csvFilePath}`);

    // Check if CSV file exists
    if (!fs.existsSync(csvFilePath)) {
      console.error('❌ CSV file not found:', csvFilePath);
      return;
    }

    console.log('✅ CSV file found');

    // Convert CSV to JSON
    const jsonArray: F1RaceData[] = await csvtojson().fromFile(csvFilePath);

    console.log(`✅ Successfully parsed ${jsonArray.length} records`);

    // Convert to properly typed objects with number conversions where needed
    const processedData = jsonArray.map(record => ({
      season: parseInt(record.season),
      round: parseInt(record.round),
      sessionType: record.sessionType,
      circuit: record.circuit,
      country: record.country,
      date: record.date,
      time: record.time,
      driver: record.driver,
      position: parseInt(record.position),
      lapTime: record.lapTime,
      points: parseInt(record.points)
    }));

    // Write JSON file
    fs.writeFileSync(jsonFilePath, JSON.stringify(processedData, null, 2), 'utf8');

    console.log(`💾 JSON file saved to: ${jsonFilePath}`);
    console.log('🎯 Conversion completed successfully!');
    
    // Show summary
    const sessionTypes = [...new Set(processedData.map(record => record.sessionType))];
    const seasons = [...new Set(processedData.map(record => record.season))];
    
    console.log('\n📊 Summary:');
    console.log(`   Records: ${processedData.length}`);
    console.log(`   Seasons: ${seasons.join(', ')}`);
    console.log(`   Session Types: ${sessionTypes.join(', ')}`);

  } catch (error) {
    console.error('❌ Error during CSV to JSON conversion:', error);
    process.exit(1);
  }
}

// Run the conversion if this script is executed directly
if (require.main === module) {
  convertCsvToJson().catch(console.error);
}

export { convertCsvToJson };
