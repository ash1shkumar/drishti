"use client";

import { ROLE_NAV, ROLE_META, STATUS_STYLES, STATUS_LABELS, T } from "@/lib/constants";
import { KpiCard, SectionHead, Pill, SevBadge, ChartTooltip, TrackLine } from "@/components/ui/SharedUI";
import { useLang } from "@/lib/lang-context";
import { DataUploader } from "./DataUploader";


import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";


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
type Role = "station-master" | "control-operator" | "maintenance-lead" | "safety-officer" | "system-admin";
type Lang = "en" | "ml";
type AppState = "landing" | "login" | "dashboard";
type Page =
  | "home" | "fleet" | "scheduling" | "finalschedule"
  | "parking" | "log" | "data" | "defects" | "incidents" | "compliance"
  | "employees" | "import" | "assets" | "settings" | "auditlog" | "permissions";

interface NavItem { id: Page; label: string; mlLabel: string; Icon: React.ElementType; }

// ─── i18n ───────────────────────────────────────────────────────────────────

export function FleetDashboard({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();
  const [filter, setFilter] = useState("all");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  // Data comes as an array of CombinedTrainData
  const allTrains = data?.trains || [];
  const filtered = filter === "all" ? allTrains : allTrains.filter((ts: any) => ts.recommendation?.toLowerCase() === filter.toLowerCase() || ts.status === filter);

  // Group for the Pie Chart
  const pieData = [
    { name: "Service", value: allTrains.filter((t:any) => t.recommendation === 'SERVICE').length, color: "#10B981" },
    { name: "Standby", value: allTrains.filter((t:any) => t.recommendation === 'STANDBY').length, color: "#6366F1" },
    { name: "Maintenance", value: allTrains.filter((t:any) => t.recommendation === 'MAINTENANCE').length, color: "#F59E0B" }
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {pieData.map((s) => (
          <button key={s.name} onClick={() => setFilter(s.name)}
            className="bg-card border border-border rounded-xl p-4 text-left hover:border-primary/40 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              <span className="text-xs text-muted-foreground font-mono">{s.name}</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 bg-card border border-border rounded-xl p-4">
          <SectionHead
            title={lang === "en" ? "Fleet Overview" : "ഫ്ലീറ്റ് ഓവർവ്യൂ"}
            sub={lang === "en" ? `${filtered.length} trainsets · ${filter === "all" ? "All statuses" : filter}` : `${filtered.length} ട്രെയിൻ`}
            right={
              <div className="flex items-center gap-2">
                <button onClick={() => setFilter("all")} className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${filter === "all" ? "bg-primary/15 text-primary border-primary/30" : "text-muted-foreground border-border hover:border-primary/30"}`}>
                  {lang === "en" ? "All" : "എല്ലാം"}
                </button>
                <Download className="w-3.5 h-3.5 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {["ID", "Name", "Fitness", "Job Cards", "Cleaning", "Score", "Recommendation"].map(h => (
                    <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((ts: any) => (
                  <tr key={ts.train_id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 pr-3 font-mono text-primary">{ts.train_id}</td>
                    <td className="py-2.5 pr-3 text-card-foreground font-medium">{ts.name}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${ts.fitness_status === 'valid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {ts.fitness_status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-card-foreground">
                      {ts.critical_jobs > 0 ? <span className="text-red-400">{ts.critical_jobs} Critical</span> : `${ts.total_jobs} Open`}
                    </td>
                    <td className={`py-2.5 pr-3 font-mono text-[10px] ${new Date(ts.cleaning_due) < new Date() ? "text-amber-400 font-bold" : "text-muted-foreground"}`}>
                      {ts.cleaning_due}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full ${ts.readiness_score > 80 ? 'bg-emerald-400' : ts.readiness_score > 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${ts.readiness_score}%` }} />
                        </div>
                        <span className="font-mono text-muted-foreground text-[10px]">{ts.readiness_score}</span>
                      </div>
                    </td>
                    <td className="py-2.5"><Pill status={ts.recommendation?.toLowerCase() || 'pending'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "AI Recommendation" : "AI ശുപാർശ"} />
            <div className="flex justify-center mt-4 h-[160px] items-center">
              {isMounted ? (
                <PieChart width={160} height={160}>
                  <Pie data={pieData} cx={80} cy={80} innerRadius={50} outerRadius={70} dataKey="value" strokeWidth={0}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              ) : (
                <div className="w-[160px] h-[160px] flex items-center justify-center">
                  <span className="text-xl font-bold text-muted-foreground/50">Loading...</span>
                </div>
              )}
            </div>
            <div className="space-y-2 mt-4">
              {pieData.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="font-mono text-card-foreground">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AI Scheduling ─────────────────────────────────────────────────────────────
export function AISchedulingPage({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();
  const canApprove = role === "station-master" || role === "control-operator";
  const [approved, setApproved] = useState<string[]>([]);

  const trains = data?.trains || [];

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="bg-card border border-primary/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
          <Cpu className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-card-foreground mb-0.5" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>
            {lang === "en" ? "AI-Generated Induction Plan" : "AI ഇൻഡക്ഷൻ പ്ലാൻ"}
          </h3>
          <p className="text-xs text-muted-foreground">{lang === "en" ? "Recommendations based on 6 core decision variables (Fitness, Job Cards, Branding, Mileage, Cleaning, Stabling). Generated at 04:00 today." : "ഫ്ലീറ്റ് ആരോഗ്യം, ഷെഡ്യൂൾ, ഡിമാൻഡ് അടിസ്ഥാനത്തിൽ AI ശുപാർശ."}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1.5 text-xs font-mono text-primary hover:text-primary/80 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "en" ? "Recalculate Schedule" : "പുനഃജനിക്കുക"}
          </button>
        </div>
      </div>

      {/* Schedule list */}
      <div className="space-y-3">
        {trains.map((t: any) => {
          const isApproved = approved.includes(t.train_id);
          const isBlocked = t.recommendation === "MAINTENANCE";
          return (
            <div key={t.train_id} className={`bg-card border rounded-xl p-4 transition-all ${isBlocked ? "border-red-500/30 bg-red-500/5" : isApproved ? "border-emerald-500/25 bg-emerald-500/5" : "border-border hover:border-primary/30"}`}>
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex items-center gap-3 shrink-0 md:w-48">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${isBlocked ? "bg-red-500/15 text-red-400" : isApproved ? "bg-emerald-500/15 text-emerald-400" : "bg-primary/10 text-primary"}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                    {isBlocked ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-xs font-mono text-primary">{t.train_id}</p>
                    <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>{t.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground mt-0.5"><Pill status={t.recommendation?.toLowerCase() || 'pending'} /></p>
                  </div>
                </div>

                <div className="flex-1 min-w-0 bg-muted/20 border border-border rounded-lg p-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                    {t.reasons?.map((r: string, idx: number) => (
                      <p key={idx} className={`text-xs font-mono ${r.startsWith('✕') ? 'text-red-400' : r.startsWith('⚠') ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {r}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 justify-between md:justify-start">
                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground font-mono mb-1">{lang === "en" ? "Readiness" : "കോൺഫ."}</p>
                    <span className={`text-2xl font-bold font-mono ${t.readiness_score >= 85 ? "text-emerald-400" : t.readiness_score >= 60 ? "text-amber-400" : "text-red-400"}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                      {t.readiness_score}
                    </span>
                  </div>
                  {canApprove && (
                    <div className="flex flex-col gap-1.5 ml-3">
                      {!isApproved ? (
                        <button onClick={() => setApproved(prev => [...prev, t.train_id])}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono hover:bg-emerald-500/20 transition-colors">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {lang === "en" ? "Approve" : "അംഗീകരിക്കുക"}
                        </button>
                      ) : (
                        <button onClick={() => setApproved(prev => prev.filter(id => id !== t.train_id))}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/50 border border-border text-muted-foreground text-xs font-mono hover:bg-red-500/10 hover:text-red-400 transition-colors">
                          <X className="w-3.5 h-3.5" /> {lang === "en" ? "Revoke" : "റദ്ദാക്കുക"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {canApprove && (
        <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              {lang === "en" ? `${approved.length} of ${trains.length} trains approved` : `${approved.length} ഓകേ`}
            </p>
            <p className="text-xs text-muted-foreground">{lang === "en" ? "Approved schedule will auto-publish to Final Schedule" : "അംഗീകൃത ഷെഡ്യൂൾ Final Schedule-ൽ പ്രസിദ്ധീകരിക്കും"}</p>
          </div>
          <button className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-mono font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center gap-2">
            <Download className="w-4 h-4" /> {lang === "en" ? "Publish Final Schedule" : "ഷെഡ്യൂൾ പ്രസിദ്ധീകരിക്കുക"}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Parking & Cleaning ───────────────────────────────────────────────────────
export function ParkingCleaningPage({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();
  const stablingTracks = (data?.parkingslots || []).filter(s => s.slot.startsWith("T-"));
  const mbays = (data?.parkingslots || []).filter(s => s.slot.startsWith("MBY"));
  const wbays = (data?.parkingslots || []).filter(s => s.slot.startsWith("WB"));

  const slotColor = (status: string) => {
    const m: Record<string, string> = {
      departed: "border-emerald-500/30 bg-emerald-500/5",
      stabled: "border-indigo-500/30 bg-indigo-500/5",
      maintenance: "border-amber-500/30 bg-amber-500/5",
      defective: "border-red-500/30 bg-red-500/5",
      cleaning: "border-purple-500/30 bg-purple-500/5",
      empty: "border-border bg-transparent",
    };
    return m[status] || "border-border bg-muted/20";
  };

  const renderSlots = (slots: any[], title: string, mlTitle: string) => (
    <div>
      <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-2">{lang === "ml" ? mlTitle : title}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {slots.map((slot) => (
          <div key={slot.slot} className={`rounded-lg border p-3 transition-all hover:shadow-sm ${slotColor(slot.status)}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono text-muted-foreground font-bold">{slot.slot}</span>
              {slot.cleaned !== null && (
                slot.cleaned
                  ? <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  : <AlertTriangle className="w-3 h-3 text-amber-400" />
              )}
            </div>
            <p className="text-xs font-mono text-primary truncate">{slot.trainset || "—"}</p>
            <div className="mt-1.5">
              <Pill status={slot.status} />
            </div>
            {slot.driver && <p className="text-[9px] text-muted-foreground font-mono mt-1 truncate">{slot.driver}</p>}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: lang === "en" ? "Departed" : "പോയി", value: stablingTracks.filter(s => s.status === "departed").length, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
          { label: lang === "en" ? "Stabled" : "നിർത്തി", value: stablingTracks.filter(s => s.status === "stabled").length, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
          { label: lang === "en" ? "In MBY" : "MBY-ൽ", value: mbays.filter(s => s.trainset).length, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
          { label: lang === "en" ? "Cleaning" : "ക്ലീൻ", value: wbays.filter(s => s.trainset).length, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
        ].map((s, i) => (
          <div key={i} className={`rounded-xl border p-4 ${s.bg}`}>
            <p className={`text-3xl font-bold mb-1 ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
            <p className="text-xs text-muted-foreground font-mono">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <MapPin className="w-4 h-4 text-primary" />
          <div>
            <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              {lang === "en" ? "Muttom Depot — Yard Layout" : "മൂട്ടം ഡിപ്പോ — യാർഡ് ലേഔട്ട്"}
            </p>
            <p className="text-xs text-muted-foreground">{lang === "en" ? "Live slot assignment · Blue Line" : "ലൈവ് സ്ലോട്ട് · ബ്ലൂ ലൈൻ"}</p>
          </div>
        </div>
        {renderSlots(stablingTracks, "Stabling Tracks (T-1 to T-12)", "സ്റ്റേബ്ലിംഗ് ട്രാക്ക്")}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderSlots(mbays, "Maintenance Bays", "അറ്റകുറ്റ ബേ")}
          {renderSlots(wbays, "Wash Bays", "വാഷ് ബേ")}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {[
          { status: "departed", label: lang === "en" ? "Departed" : "പോയി" },
          { status: "stabled", label: lang === "en" ? "Stabled" : "നിർത്തി" },
          { status: "maintenance", label: lang === "en" ? "Maintenance" : "അറ്റകുറ്റം" },
          { status: "defective", label: lang === "en" ? "Defective" : "തകരാർ" },
          { status: "cleaning", label: lang === "en" ? "Cleaning" : "ക്ലീനിംഗ്" },
          { status: "empty", label: lang === "en" ? "Empty" : "ഒഴിഞ്ഞ" },
        ].map(({ status, label }) => (
          <div key={status} className="flex items-center gap-1.5">
            <Pill status={status} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Final Schedule ───────────────────────────────────────────────────────────
export function FinalSchedulePage({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();
  const canExport = role === "station-master" || role === "control-operator";

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>
            {lang === "en" ? "Today's Departure Schedule — Blue Line" : "ഇന്നത്തെ ഡിപ്പാർച്ചർ ഷെഡ്യൂൾ — ബ്ലൂ ലൈൻ"}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono">{lang === "en" ? "Jan 15, 2025 · Muttom Depot · Issued 04:00" : "Jan 15, 2025 · Approved"}</p>
        </div>
        {canExport && (
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors">
              <Download className="w-3.5 h-3.5" /> {lang === "en" ? "Export PDF" : "PDF"}
            </button>
            {role === "station-master" && (
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/15 border border-primary/30 text-xs font-mono text-primary hover:bg-primary/25 transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5" /> {lang === "en" ? "Confirm & Publish" : "അംഗീകരിക്കുക"}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["#", lang === "en" ? "Trainset" : "ട്രെയിൻ", lang === "en" ? "Name" : "പേര്", lang === "en" ? "Depart" : "പോകും", lang === "en" ? "From" : "നിന്ന്", lang === "en" ? "Route" : "റൂട്ട്", lang === "en" ? "Driver" : "ഡ്രൈവർ", lang === "en" ? "Status" : "സ്ഥിതി"].map(h => (
                  <th key={h} className="text-left py-2.5 pr-4 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data?.finalschedule || []).map((row) => (
                <tr key={row.seq} className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${row.status === "blocked" ? "opacity-50" : ""}`}>
                  <td className="py-3 pr-4 font-mono text-muted-foreground">{row.seq}</td>
                  <td className="py-3 pr-4 font-mono text-primary">{row.trainset}</td>
                  <td className="py-3 pr-4 text-card-foreground font-medium">{row.name}</td>
                  <td className={`py-3 pr-4 font-mono font-bold text-sm ${row.status === "blocked" ? "text-muted-foreground" : "text-card-foreground"}`}>{row.depart}</td>
                  <td className="py-3 pr-4 text-muted-foreground text-xs">{row.from}</td>
                  <td className="py-3 pr-4 text-muted-foreground text-xs max-w-[150px] truncate">{row.route}</td>
                  <td className="py-3 pr-4 font-mono text-muted-foreground">{row.driver}</td>
                  <td className="py-3"><Pill status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: lang === "en" ? "Departed" : "പോയി", value: (data?.finalschedule || []).filter(s => s.status === "departed").length, color: "text-emerald-400" },
          { label: lang === "en" ? "Scheduled" : "ഷെഡ്", value: (data?.finalschedule || []).filter(s => s.status === "scheduled").length, color: "text-blue-400" },
          { label: lang === "en" ? "Awaiting Approval" : "കാത്ത്", value: (data?.finalschedule || []).filter(s => s.status === "pending-approval").length, color: "text-amber-400" },
          { label: lang === "en" ? "Blocked" : "ബ്ലോക്ക്", value: (data?.finalschedule || []).filter(s => s.status === "blocked").length, color: "text-red-400" },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Operational Log ──────────────────────────────────────────────────────────
export function OperationalLogPage({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();
  const logColors = { normal: "border-border bg-muted/10", alert: "border-amber-500/25 bg-amber-500/5", incident: "border-red-500/25 bg-red-500/5", maintenance: "border-blue-500/25 bg-blue-500/5" };
  const logIcons = { normal: <Activity className="w-3.5 h-3.5 text-muted-foreground" />, alert: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />, incident: <AlertCircle className="w-3.5 h-3.5 text-red-400" />, maintenance: <Wrench className="w-3.5 h-3.5 text-blue-400" /> };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "Operational Log — Jan 15, 2025" : "ഓപ്പറേഷൻ ലോഗ് — Jan 15, 2025"}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{lang === "en" ? `Blue Line · ${(data?.opslog || []).length} events recorded today` : `ബ്ലൂ ലൈൻ · ${(data?.opslog || []).length} ഇവൻ്റ്`}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <Filter className="w-3.5 h-3.5" /> {lang === "en" ? "Filter" : "ഫിൽ"}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <Download className="w-3.5 h-3.5" /> {lang === "en" ? "Export" : "ഡൗൺ"}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="relative pl-4">
          <div className="absolute left-0 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-3">
            {(!data?.opslog || data.opslog.length === 0) ? (
              <div className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</div>
            ) : data.opslog.map((entry: any, i: number) => (
              <div key={i} className="relative">
                <div className="absolute -left-[1.375rem] top-3 w-2.5 h-2.5 rounded-full border-2 border-background"
                  style={{ background: entry.type === "normal" ? "#475569" : entry.type === "alert" ? "#F59E0B" : entry.type === "incident" ? "#EF4444" : "#3B82F6" }} />
                <div className={`rounded-lg border p-3 ml-2 ${logColors[entry.type as keyof typeof logColors] || logColors.normal}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {logIcons[entry.type as keyof typeof logIcons] || logIcons.normal}
                    <span className="text-xs font-semibold text-card-foreground">{entry.event}</span>
                    <span className="text-[10px] font-mono text-muted-foreground ml-auto">{entry.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{entry.details}</p>
                  <p className="text-[10px] font-mono text-muted-foreground/70 mt-1">{lang === "en" ? "By" : "ഓഫ്."}: {entry.operator}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Data & Operations ────────────────────────────────────────────────────────
export function DataOperationsPage({ role, data }: { role: string; data?: any }) {
  const { lang } = useLang();

  // The unified DataUploader handles everything including Accepted Data Types, Templates, and Schema Modals natively based on session context
  return (
    <div className="space-y-6">
      <SectionHead 
        title={lang === "en" ? "Data Ingestion" : "ഡേറ്റ ഇൻജഷൻ"} 
        sub={lang === "en" ? "Upload operational data files to dynamically update the application" : "ആപ്ലിക്കേഷൻ അപ്‌ഡേറ്റ് ചെയ്യാൻ ഡാറ്റ ഫയലുകൾ അപ്‌ലോഡ് ചെയ്യുക"} 
      />
      <DataUploader />
    </div>
  );
}

// ─── Defect Register (Maintenance Lead) ───────────────────────────────────────
export function DefectRegisterPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const criticalCount = (data?.defects || []).filter((d:any) => d.priority === "critical").length;
  const highCount = (data?.defects || []).filter((d:any) => d.priority === "high").length;
  const mediumCount = (data?.defects || []).filter((d:any) => d.priority === "medium").length;
  const lowCount = (data?.defects || []).filter((d:any) => d.priority === "low").length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: lang === "en" ? "Critical" : "ക്രിറ്റിക്കൽ", value: criticalCount, color: "text-red-400", bg: "bg-red-500/10 border-red-500/25" },
          { label: lang === "en" ? "High" : "ഉയർന്ന",          value: highCount, color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/25" },
          { label: lang === "en" ? "Medium" : "ഇടത്തരം",        value: mediumCount, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/25" },
          { label: lang === "en" ? "Low" : "കുറഞ്ഞ",            value: lowCount, color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/25" },
        ].map((s, i) => (
          <div key={i} className={`rounded-xl border p-4 ${s.bg}`}>
            <p className={`text-2xl font-bold ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "Defect Register" : "ഡിഫക്ട് രജിസ്‌റ്റർ"} sub={lang === "en" ? "Live defects across all trainsets" : "എല്ലാ ട്രെയിനുകളിലും ലൈവ്"} />
        <div className="space-y-3">
          {(!data?.defects || data.defects.length === 0) ? (
            <div className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</div>
          ) : (data.defects).map((d: any) => (
            <div key={d.id} className={`rounded-xl border p-4 ${d.priority === "critical" ? "border-red-500/30 bg-red-500/5" : d.priority === "high" ? "border-orange-500/25 bg-orange-500/5" : d.priority === "medium" ? "border-amber-500/25 bg-amber-500/5" : "border-border bg-muted/20"}`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-red-400 font-bold">{d.job_card_id}</span>
                  <SevBadge sev={d.priority} />
                  <Pill status={d.status} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                    {d.train_id} · {d.issue}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.due_date ? `Due: ${d.due_date}` : ''}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Incidents (Safety Officer) ───────────────────────────────────────────────
export function IncidentsPage({ data }: { data?: any }) {
  const { lang } = useLang();
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: lang === "en" ? "Total Today" : "ആകെ ഇന്ന്",       value: (data?.incidents || []).length, color: "text-card-foreground", bg: "bg-card border-border" },
          { label: lang === "en" ? "Investigating" : "അന്വേഷണം",       value: (data?.incidents || []).filter((i:any) => i.status === "investigating").length, color: "text-amber-400",       bg: "bg-amber-500/10 border-amber-500/25" },
          { label: lang === "en" ? "Closed" : "ക്ലോസ്ഡ്",              value: (data?.incidents || []).filter((i:any) => i.status === "closed").length, color: "text-emerald-400",     bg: "bg-emerald-500/10 border-emerald-500/25" },
          { label: lang === "en" ? "High Severity" : "ഉയർന്ന ഗൗരവം",   value: (data?.incidents || []).filter((i:any) => i.severity === "high").length, color: "text-red-400",         bg: "bg-red-500/10 border-red-500/25" },
        ].map((s, i) => (
          <div key={i} className={`rounded-xl border p-4 ${s.bg}`}>
            <p className={`text-2xl font-bold ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "Today's Incidents" : "ഇന്നത്തെ ഇൻസിഡൻ്റ്"} sub={lang === "en" ? "All recorded incidents — Jan 15, 2025" : "Jan 15, 2025"} />
        <div className="space-y-3">
          {(!data?.incidents || data.incidents.length === 0) ? (
            <div className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</div>
          ) : data.incidents.map((inc: any) => (
            <div key={inc.id} className={`rounded-xl border p-4 ${inc.status === "investigating" ? "border-amber-500/25 bg-amber-500/5" : "border-emerald-500/20 bg-emerald-500/5"}`}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-amber-400 font-bold">{inc.id}</span>
                    <SevBadge sev={inc.severity} />
                    <Pill status={inc.status} />
                  </div>
                  <p className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                    {inc.type} · {inc.station}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{inc.description}</p>
                </div>
                <div className="ml-auto text-right shrink-0">
                  <p className="text-[10px] font-mono text-muted-foreground">{inc.time}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">{lang === "en" ? "Officer" : "ഓഫ്."}: {inc.officer}</p>
                  <button className="mt-2 text-[10px] font-mono text-primary hover:text-primary/80 transition-colors flex items-center gap-1 ml-auto">
                    <Eye className="w-3 h-3" /> {lang === "en" ? "View Report" : "റിപ്പോർട്ട്"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Compliance (Safety Officer) ───────────────────────────────────────────────
export function CompliancePage({ data }: { data?: any }) {
  const { lang } = useLang();
  const passCount = (data?.compliance || []).filter(c => c.status === "pass").length;
  const failCount = (data?.compliance || []).filter(c => c.status === "fail").length;
  const pendCount = (data?.compliance || []).filter(c => c.status === "pending").length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: lang === "en" ? "Passed" : "പാസ്", value: passCount, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/25" },
          { label: lang === "en" ? "Failed" : "ഫെയ്ൽ", value: failCount, color: "text-red-400",    bg: "bg-red-500/10 border-red-500/25" },
          { label: lang === "en" ? "Pending" : "കാത്ത്", value: pendCount, color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/25" },
        ].map((s, i) => (
          <div key={i} className={`rounded-xl border p-4 text-center ${s.bg}`}>
            <p className={`text-3xl font-bold ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "Daily Compliance Checks" : "ഡൈലി കംപ്ലയൻസ്"} sub={lang === "en" ? `${passCount}/${(data?.compliance || []).length} completed · 1 failure requires action` : `${passCount}/${(data?.compliance || []).length} · 1 ഫെയ്ൽ`} />
        <div className="space-y-2">
          {(!data?.compliance || data.compliance.length === 0) ? (
            <div className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</div>
          ) : data.compliance.map((c: any, i: number) => (
            <div key={i} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${c.status === "pass" ? "border-emerald-500/15 bg-emerald-500/5 hover:border-emerald-500/30" : c.status === "fail" ? "border-red-500/25 bg-red-500/5" : "border-border bg-muted/20"}`}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                {c.status === "pass" ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> :
                  c.status === "fail" ? <AlertTriangle className="w-4 h-4 text-red-400" /> :
                  <Clock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-card-foreground">{c.check}</p>
                <p className="text-[10px] text-muted-foreground font-mono">{c.station}</p>
              </div>
              <div className="text-right">
                <Pill status={c.status} />
                <p className="text-[10px] font-mono text-muted-foreground mt-1">{c.officer !== "—" ? c.officer : ""} {c.time !== "—" ? c.time : ""}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── System Admin: Overview ───────────────────────────────────────────────────
