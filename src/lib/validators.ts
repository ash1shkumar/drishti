import { DATASET_CONFIG } from './dataset-config';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  data: any[];
}

export function validateDataset(datasetId: string, rows: any[]): ValidationResult {
  const errors: string[] = [];
  const validData: any[] = [];
  
  if (!rows || rows.length === 0) {
    return { valid: false, errors: ['File contains no data rows.'], data: [] };
  }

  const config = DATASET_CONFIG[datasetId];
  if (!config) {
    return { valid: false, errors: [`Unknown dataset config: ${datasetId}`], data: [] };
  }

  // Check headers against first row
  const firstRow = rows[0];
  const requiredColumns = config.columns.filter(c => c.required);
  
  const missingHeaders = requiredColumns.filter(c => !(c.dbColumn in firstRow));
  if (missingHeaders.length > 0) {
    const missingNames = missingHeaders.map(c => c.csvHeader).join(', ');
    errors.push(`Missing required columns: ${missingNames}`);
    return { valid: false, errors, data: [] };
  }

  // Validate individual rows
  rows.forEach((row, index) => {
    let rowValid = true;
    
    // Check required fields and types
    for (const col of config.columns) {
      const val = row[col.dbColumn];
      
      if (col.required && (val === undefined || val === null || val === '')) {
        errors.push(`Row ${index + 1}: Missing value for required column '${col.csvHeader}'`);
        rowValid = false;
      }

      if (val !== undefined && val !== null && val !== '') {
         // Optional: type validation
         if (col.type === 'number' && isNaN(Number(val))) {
           errors.push(`Row ${index + 1}: '${col.csvHeader}' must be a valid number`);
           rowValid = false;
         }
      }
    }
    
    if (rowValid) {
      validData.push(row);
    }
  });

  return {
    valid: validData.length > 0 && errors.length === 0,
    errors,
    data: validData
  };
}
