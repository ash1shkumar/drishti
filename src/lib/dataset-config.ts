export type RoleId = "control-operator" | "maintenance-lead" | "system-admin" | "station-master";

export type ColumnConfig = {
  csvHeader: string;
  dbColumn: string;
  type: "string" | "number" | "date" | "boolean";
  required: boolean;
  example: string;
  aliases?: string[];
};

export type DatasetConfig = {
  id: string;
  name: string;
  ownerRole: RoleId;
  description: string;
  acceptedFormats: string[];
  table: string;
  primaryKey: string | string[];
  columns: ColumnConfig[];
};

export function normalizeHeader(header: string): string {
  if (!header) return '';
  return header
    .toLowerCase()
    .replace(/percent/g, '%') // Normalize "percent" to "%"
    .replace(/minutes?/g, 'min') // Normalize minutes
    .replace(/[^a-z0-9%]/g, '') // Remove all non-alphanumeric except %
    .trim();
}

export const DATASET_CONFIG: Record<string, DatasetConfig> = {
  fitness_certificates: {
    id: "fitness_certificates",
    name: "Fitness Certificates",
    ownerRole: "control-operator",
    description: "Upload Train Fitness & Validations",
    acceptedFormats: ["CSV", "XLSX"],
    table: "fitness_certificates",
    primaryKey: "train_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Rolling Stock Valid Until", dbColumn: "rolling_stock_valid_until", type: "date", required: true, example: "2026-09-15" },
      { csvHeader: "Signaling Valid Until", dbColumn: "signalling_valid_until", type: "date", required: true, example: "2026-09-15", aliases: ["Signalling Valid Until"] },
      { csvHeader: "Telecom Valid Until", dbColumn: "telecom_valid_until", type: "date", required: true, example: "2026-09-15" },
      { csvHeader: "Inspection Date", dbColumn: "inspection_date", type: "date", required: true, example: "2026-08-29" },
      { csvHeader: "Status", dbColumn: "overall_status", type: "string", required: true, example: "valid" }
    ]
  },
  live_control: {
    id: "live_control",
    name: "Live Train Control",
    ownerRole: "control-operator",
    description: "Live locations and tracking",
    acceptedFormats: ["CSV", "XLSX"],
    table: "live_train_movement",
    primaryKey: "train_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Location", dbColumn: "current_station", type: "string", required: true, example: "Aluva" },
      { csvHeader: "Current Status", dbColumn: "current_status", type: "string", required: false, example: "moving", aliases: ["current status", "current_status", "CURRENT STATUS"] },
      { csvHeader: "Delay(min)", dbColumn: "delay_mins", type: "number", required: true, example: "0", aliases: ["Delay (min)", "delay_min", "delay_mins"] },
      { csvHeader: "Headway(min)", dbColumn: "headway_mins", type: "number", required: false, example: "6", aliases: ["Headway (min)", "headway_min", "headway_mins"] },
      { csvHeader: "Route", dbColumn: "route", type: "string", required: false, example: "Blue Line" },
      { csvHeader: "Service Status", dbColumn: "service_status", type: "string", required: false, example: "active" }
    ]
  },
  job_cards: {
    id: "job_cards",
    name: "Job Cards",
    ownerRole: "maintenance-lead",
    description: "Open and closed maintenance job cards",
    acceptedFormats: ["CSV", "XLSX"],
    table: "job_cards",
    primaryKey: "job_card_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Job Card ID", dbColumn: "job_card_id", type: "string", required: true, example: "JC-001" },
      { csvHeader: "Issue", dbColumn: "issue", type: "string", required: true, example: "Brake Squeal" },
      { csvHeader: "Priority", dbColumn: "priority", type: "string", required: true, example: "high" },
      { csvHeader: "Status", dbColumn: "status", type: "string", required: true, example: "open" },
      { csvHeader: "Due Date", dbColumn: "due_date", type: "date", required: true, example: "2026-09-01" }
    ]
  },
  mileage: {
    id: "mileage",
    name: "Mileage & Component Wear",
    ownerRole: "maintenance-lead",
    description: "Wear percentages and odometer data",
    acceptedFormats: ["CSV", "XLSX"],
    table: "mileage_component_wear",
    primaryKey: "train_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Total KM", dbColumn: "total_km", type: "number", required: true, example: "12000" },
      { csvHeader: "Brake Pad%", dbColumn: "brake_pad_wear_percent", type: "number", required: true, example: "45", aliases: ["Brake Pad %", "Brake Pad%", "brake pad %", "brake_pad_percent", "brake_pad_wear_percent"] },
      { csvHeader: "HVAC%", dbColumn: "hvac_wear_percent", type: "number", required: true, example: "20", aliases: ["HVAC%", "HVAC %", "hvac_percent", "hvac_wear_percent"] },
      { csvHeader: "Bogie%", dbColumn: "bogie_wear_percent", type: "number", required: true, example: "10", aliases: ["Bogie%", "Bogie %", "bogie_percent", "bogie_wear_percent"] }
    ]
  },
  final_schedule: {
    id: "final_schedule",
    name: "Final Schedule",
    ownerRole: "maintenance-lead",
    description: "Final induction decisions",
    acceptedFormats: ["CSV", "XLSX"],
    table: "final_schedule",
    primaryKey: "train_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Final Decision", dbColumn: "final_decision", type: "string", required: true, example: "SERVICE" },
      { csvHeader: "Approved By", dbColumn: "approved_by", type: "string", required: true, example: "ML-01", aliases: ["approved_by"] },
      { csvHeader: "Timestamp", dbColumn: "timestamp", type: "string", required: true, example: "2026-08-29T10:00:00Z" }
    ]
  },
  stabling: {
    id: "stabling",
    name: "Depot / Stabling Layout",
    ownerRole: "maintenance-lead",
    description: "Depot track allocations",
    acceptedFormats: ["CSV", "XLSX"],
    table: "stabling_geometry",
    primaryKey: "bay_id",
    columns: [
      { csvHeader: "Bay ID", dbColumn: "bay_id", type: "string", required: true, example: "BAY-1" },
      { csvHeader: "Depot", dbColumn: "depot", type: "string", required: true, example: "Muttom" },
      { csvHeader: "Track", dbColumn: "track", type: "string", required: true, example: "Track-A" },
      { csvHeader: "IBL Line", dbColumn: "ibl_position", type: "string", required: false, example: "Line 1", aliases: ["ibl_line", "IBL Line"] },
      { csvHeader: "Capacity", dbColumn: "capacity", type: "number", required: false, example: "2" },
      { csvHeader: "Current Occupant(Train ID)", dbColumn: "train_id", type: "string", required: false, example: "TM001", aliases: ["Current Occupant(Train ID)", "Current Occupant (Train ID)", "current_occupant_train_id"] },
      { csvHeader: "Status", dbColumn: "status", type: "string", required: false, example: "occupied" }
    ]
  },
  branding: {
    id: "branding",
    name: "Branding Data",
    ownerRole: "system-admin",
    description: "External wrap contracts",
    acceptedFormats: ["CSV", "XLSX"],
    table: "branding_contracts",
    primaryKey: "train_id",
    columns: [
      { csvHeader: "Train ID", dbColumn: "train_id", type: "string", required: true, example: "TM001", aliases: ["Train_ID", "train id", "train_id"] },
      { csvHeader: "Advertiser", dbColumn: "advertiser", type: "string", required: false, example: "Coke" },
      { csvHeader: "Contract End", dbColumn: "sla_deadline", type: "date", required: true, example: "2026-12-31", aliases: ["contract_end", "Contract End"] },
      { csvHeader: "Wrap Type", dbColumn: "wrap_type", type: "string", required: false, example: "Full Wrap" },
      { csvHeader: "Revenue(INR)", dbColumn: "revenue_inr", type: "number", required: false, example: "500000", aliases: ["Revenue (INR)", "revenue_inr"] },
      { csvHeader: "Status", dbColumn: "status", type: "string", required: true, example: "active" }
    ]
  },
  station_ops: {
    id: "station_ops",
    name: "Station Master List",
    ownerRole: "station-master",
    description: "Station statuses and delays",
    acceptedFormats: ["CSV", "XLSX"],
    table: "station_operations",
    primaryKey: "station_id",
    columns: [
      { csvHeader: "Station ID", dbColumn: "station_id", type: "string", required: true, example: "STN-ALUVA" },
      { csvHeader: "Status", dbColumn: "status", type: "string", required: true, example: "active" },
      { csvHeader: "Station Name", dbColumn: "station_name", type: "string", required: true, example: "Aluva" },
      { csvHeader: "Platform", dbColumn: "platform", type: "string", required: true, example: "Platform 1" },
      { csvHeader: "Station Delay(min)", dbColumn: "delays_mins", type: "number", required: true, example: "0", aliases: ["Station Delay(min)", "Station Delay (min)", "station_delay_min"] }
    ]
  }
};
