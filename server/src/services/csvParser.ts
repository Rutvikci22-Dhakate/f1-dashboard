import * as fs from 'fs';
import * as path from 'path';

// Interface for the CSV row structure
export interface F1ScheduleRow {
  round: number;
  GrandPrix: string;
  circuit: string;
  session: string;
  datetimeUTC: string;
}

// Interface for validation result
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  data: F1ScheduleRow[];
}

export class CSVParser {
  private csvFilePath: string;

  constructor() {
    this.csvFilePath = path.join(__dirname, '../../data/f1_2025_schedule_partial.csv');
  }

  // Step 1: Parse CSV file
  public parseCSV(): ValidationResult {
    try {
      console.log(`📄 Reading CSV file: ${this.csvFilePath}`);
      
      // Check if file exists
      if (!fs.existsSync(this.csvFilePath)) {
        return {
          isValid: false,
          errors: ['CSV file not found'],
          data: []
        };
      }

      // Read file content
      const fileContent = fs.readFileSync(this.csvFilePath, 'utf8');
      const lines = fileContent.trim().split('\n');
      
      if (lines.length < 2) {
        return {
          isValid: false,
          errors: ['CSV file must have header and at least one data row'],
          data: []
        };
      }

      // Parse header
      const header = lines[0].split(',').map(col => col.trim());
      console.log(`📋 CSV Header: ${header.join(', ')}`);

      // Parse data rows
      const data: F1ScheduleRow[] = [];
      const errors: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map(col => col.trim());
        
        if (row.length !== header.length) {
          errors.push(`Row ${i}: Column count mismatch (expected ${header.length}, got ${row.length})`);
          continue;
        }

        // Create row object
        const rowData: any = {};
        header.forEach((col, index) => {
          rowData[col] = row[index];
        });

        // Convert to typed interface
        try {
          const scheduledRow: F1ScheduleRow = {
            round: parseInt(rowData.round),
            GrandPrix: rowData.GrandPrix,
            circuit: rowData.circuit,
            session: rowData.session,
            datetimeUTC: rowData.datetimeUTC
          };

          data.push(scheduledRow);
        } catch (error) {
          errors.push(`Row ${i}: Failed to parse data - ${error}`);
        }
      }

      console.log(`✅ Parsed ${data.length} rows from CSV`);
      
      return {
        isValid: errors.length === 0,
        errors,
        data
      };

    } catch (error) {
      console.error('❌ Error parsing CSV:', error);
      return {
        isValid: false,
        errors: [`Failed to read CSV file: ${error}`],
        data: []
      };
    }
  }

  // Step 2: Validate CSV format and schema
  public validateSchema(data: F1ScheduleRow[]): ValidationResult {
    const errors: string[] = [];
    const validatedData: F1ScheduleRow[] = [];

    console.log(`🔍 Validating ${data.length} rows...`);

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowErrors: string[] = [];

      // Validate round (number, 1-24)
      if (isNaN(row.round) || row.round < 1 || row.round > 24) {
        rowErrors.push(`invalid round: ${row.round}`);
      }

      // Validate GrandPrix (non-empty string)
      if (!row.GrandPrix || row.GrandPrix.trim().length === 0) {
        rowErrors.push('GrandPrix cannot be empty');
      }

      // Validate circuit (non-empty string)
      if (!row.circuit || row.circuit.trim().length === 0) {
        rowErrors.push('circuit cannot be empty');
      }

      // Validate session (must be valid F1 session type)
      const validSessions = ['FP1', 'FP2', 'FP3', 'Qualifying', 'Sprint Qualifying', 'Sprint', 'Race'];
      if (!validSessions.includes(row.session)) {
        rowErrors.push(`invalid session type: ${row.session}`);
      }

      // Validate datetimeUTC (ISO8601 format)
      const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
      if (!dateRegex.test(row.datetimeUTC)) {
        rowErrors.push(`invalid datetime format: ${row.datetimeUTC} (expected ISO8601 UTC)`);
      } else {
        // Try to parse the date to ensure it's valid
        const parsedDate = new Date(row.datetimeUTC);
        if (isNaN(parsedDate.getTime())) {
          rowErrors.push(`invalid datetime value: ${row.datetimeUTC}`);
        }
      }

      // If row has errors, add to error list
      if (rowErrors.length > 0) {
        errors.push(`Row ${i + 2}: ${rowErrors.join(', ')}`); // +2 because header is row 1
      } else {
        validatedData.push(row);
      }
    }

    const isValid = errors.length === 0;
    
    if (isValid) {
      console.log(`✅ All ${validatedData.length} rows are valid`);
    } else {
      console.log(`⚠️  Found ${errors.length} validation errors in CSV`);
      errors.forEach(error => console.log(`   - ${error}`));
    }

    return {
      isValid,
      errors,
      data: validatedData
    };
  }

  // Combined parse and validate method
  public parseAndValidate(): ValidationResult {
    const parseResult = this.parseCSV();
    
    if (!parseResult.isValid) {
      return parseResult; // Return parse errors
    }

    // Validate the parsed data
    return this.validateSchema(parseResult.data);
  }
}

// Export singleton instance
export const csvParser = new CSVParser();
