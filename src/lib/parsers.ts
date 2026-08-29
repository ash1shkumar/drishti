import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { DATASET_CONFIG, normalizeHeader } from './dataset-config';

/**
 * Parses a File object (CSV or Excel) into an array of objects based on a specific dataset config.
 */
export async function parseSpreadsheet(file: File, datasetId: string): Promise<any[]> {
  const config = DATASET_CONFIG[datasetId];
  if (!config) {
    throw new Error(`Unknown dataset config: ${datasetId}`);
  }

  const extension = file.name.split('.').pop()?.toLowerCase();
  let rawJson: any[] = [];
  let fileHeaders: string[] = [];

  if (extension === 'csv') {
    const csvResult = await parseCSV(file);
    rawJson = csvResult.data;
    fileHeaders = csvResult.meta.fields || [];
  } else if (extension === 'xlsx' || extension === 'xls') {
    const excelResult = await parseExcel(file);
    rawJson = excelResult.data;
    fileHeaders = excelResult.headers;
  } else {
    throw new Error('Unsupported file format. Please upload CSV or Excel files.');
  }

  // Pre-compute header mapping
  // Map normalized file headers to their actual dbColumn names based on config
  const headerMap = new Map<string, string>(); // fileHeader (original) -> dbColumn
  
  for (const fHeader of fileHeaders) {
    const normalizedFHeader = normalizeHeader(fHeader);
    if (!normalizedFHeader) continue;
    
    const matchedCol = config.columns.find(col => {
      if (normalizeHeader(col.csvHeader) === normalizedFHeader) return true;
      if (col.aliases) {
        return col.aliases.some(alias => normalizeHeader(alias) === normalizedFHeader);
      }
      return false;
    });
    
    if (matchedCol) {
      headerMap.set(fHeader, matchedCol.dbColumn);
    }
  }

  // Map data
  const normalizedData = rawJson.map(row => {
    const newRow: any = {};
    for (const [fHeader, dbColumn] of headerMap.entries()) {
      let value = row[fHeader];
      
      // Handle JS Dates from Excel
      if (value instanceof Date) {
        value = value.toISOString().split('T')[0];
      } else if (typeof value === 'string') {
        value = value.trim();
        if (value === '') value = null;
      }
      
      if (value !== undefined) {
        newRow[dbColumn] = value;
      }
    }
    return newRow;
  });

  return normalizedData;
}

function parseCSV(file: File): Promise<{ data: any[], meta: Papa.ParseMeta }> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve({ data: results.data, meta: results.meta });
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}

async function parseExcel(file: File): Promise<{ data: any[], headers: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Get headers (first row)
        const headerRow: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0] as any[];
        const headers = headerRow ? headerRow.map(h => String(h)) : [];
        
        // Convert to JSON array of objects
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: null });
        
        resolve({ data: rawJson, headers });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
