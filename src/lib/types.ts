import React from "react";
export type Role = "station-master" | "control-operator" | "maintenance-lead" | "safety-officer" | "system-admin";
export type Lang = "en" | "ml";
export type AppState = "landing" | "login" | "dashboard";
export type Page =
  | "home" | "fleet" | "scheduling" | "finalschedule"
  | "parking" | "log" | "data" | "defects" | "incidents" | "compliance"
  | "employees" | "import" | "assets" | "settings" | "auditlog" | "permissions";

export interface NavItem { id: Page; label: string; mlLabel: string; Icon: React.ElementType; }

export interface TrainMaster {
  train_id: string;
  name: string;
  line: string;
  cars: number;
  status: string;
}

export interface InductionRecommendation {
  train_id: string;
  recommendation: "SERVICE" | "STANDBY" | "MAINTENANCE";
  readiness_score: number;
  reasons: string[];
  status: string;
}

export interface CombinedTrainData {
  train_id: string;
  name: string;
  status: string;
  fitness_status: string;
  total_km: number;
  critical_jobs: number;
  total_jobs: number;
  branding_deficit: number;
  cleaning_due: string;
  readiness_score: number;
  recommendation: string;
  reasons: string[];
}
