"use client";

import { STATUS_STYLES, STATUS_LABELS } from "@/lib/constants";
import { useLang } from "@/lib/lang-context";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";


import {
  Train, Shield, Wrench, Radio, Calendar, Clock, AlertTriangle,
  CheckCircle2, Upload, Download, Search, Bell, LogOut, Menu, X,
  ChevronRight, MapPin, Activity, TrendingUp, FileText, ArrowRight,
  Globe, RefreshCw, Filter, LayoutDashboard, Database, Eye, Zap,
  MoreHorizontal, Timer, AlertCircle, CheckSquare, Hash, Cpu,
  ChevronDown, ArrowUpRight, Layers, BarChart2, Users, Settings,
  Circle, ClipboardList, Gauge, TrendingDown, Wind,
  UserPlus, Lock, Server, Pencil, Trash2, KeyRound, AlertOctagon,
  CheckCheck, XCircle, BarChart as BarChartIcon, HardDrive
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar
} from "recharts";

// ─── Types ─────────────────────────────────────────────────────────────────
// Types removed as they were unused

// ─── i18n ───────────────────────────────────────────────────────────────────

export function Pill({ status }: { status: string }) {
  const { lang } = useLang();
  const s = STATUS_STYLES[status] || STATUS_STYLES["pending"];
  const l = STATUS_LABELS[status] || { en: status, ml: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono rounded border ${s.pill}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {lang === "ml" ? l.ml : l.en}
    </span>
  );
}

export function SevBadge({ sev }: { sev: string }) {
  const map: Record<string, string> = {
    critical: "bg-red-900/30 text-red-300 border-red-500/30",
    high:     "bg-orange-900/20 text-orange-300 border-orange-500/30",
    medium:   "bg-amber-900/20 text-amber-300 border-amber-500/30",
    low:      "bg-slate-700/20 text-slate-400 border-slate-600/25",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono rounded border uppercase tracking-wide ${map[sev] || map.low}`}>
      {sev}
    </span>
  );
}

export function KpiCard({ label, value, unit, sub, icon: Icon, accent }: {
  label: string; value: string | number; unit?: string; sub?: string;
  icon: React.ElementType; accent: string;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest">{label}</span>
        <div className={`w-7 h-7 rounded flex items-center justify-center ${accent}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function SectionHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="text-base font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.02em" }}>{title}</h2>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function TrackLine({ pos }: { pos: number }) {
  const stations = ["Aluva", "CUSAT", "Edapally", "Palarivattom", "MG Road", "Ernakulam S", "Vyttila", "SN Junction"];
  const pct = (pos / (stations.length - 1)) * 100;
  return (
    <div className="w-full">
      <div className="relative flex items-center h-8">
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-border" />
        {stations.map((_, i) => (
          <div key={i} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-border bg-background"
            style={{ left: `${(i / (stations.length - 1)) * 100}%` }} />
        ))}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 transition-all duration-1000"
          style={{ left: `${pct}%` }}>
          <div className="w-4 h-4 rounded-full bg-primary border-2 border-accent shadow-lg shadow-primary/50" />
        </div>
      </div>
      <div className="relative flex justify-between mt-1">
        {stations.map((s, i) => (
          <span key={i} className="text-[9px] text-muted-foreground font-mono" style={{ position: "absolute", left: `${(i / (stations.length - 1)) * 100}%`, transform: "translateX(-50%)" }}>{s}</span>
        ))}
      </div>
    </div>
  );
}

export function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-2.5 text-xs shadow-xl">
      {label && <p className="text-muted-foreground mb-1.5 font-mono">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="text-card-foreground font-mono ml-auto pl-3">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Footer ─────────────────────────────────────────────────────────────────
export function Footer() {
  const { lang } = useLang();
  return (
    <footer className="border-t border-border bg-card">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Train className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.06em" }}>
                {lang === "ml" ? "ദൃഷ്ടി" : "DRISHTI"}
              </p>
              <p className="text-xs text-muted-foreground">{lang === "ml" ? "കൊച്ചി മെട്രോ റെയിൽ ലിമിറ്റഡ്" : "Kochi Metro Rail Limited"}</p>
            </div>
          </div>
          <div className="text-xs text-muted-foreground text-center space-y-0.5">
            <p className="font-mono">{lang === "ml" ? "JLN മെട്രോ സ്റ്റേഷൻ, 4th ഫ്ലോർ, കലൂർ, എറണാകുളം 682017" : "JLN Metro Station, 4th Floor, Kaloor, Ernakulam 682017"}</p>
            <p className="font-mono">customerrelations@kmrl.co.in</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-card-foreground transition-colors text-xs font-mono flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" /></svg>
              GitHub
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-card-foreground transition-colors text-xs font-mono flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
              LinkedIn
            </a>
            <a href="https://x.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-card-foreground transition-colors text-xs font-mono flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              X
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Language Toggle ─────────────────────────────────────────────────────────
export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <button
      onClick={() => setLang(lang === "en" ? "ml" : "en")}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border bg-muted/50 hover:bg-muted text-xs font-mono text-muted-foreground hover:text-card-foreground transition-all"
    >
      <Globe className="w-3.5 h-3.5" />
      <span className="uppercase tracking-wider">{lang === "en" ? "ML" : "EN"}</span>
    </button>
  );
}

// ─── Landing Page ────────────────────────────────────────────────────────────
