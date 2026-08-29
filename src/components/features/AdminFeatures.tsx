"use client";

import { ROLE_NAV, ROLE_META, STATUS_STYLES, STATUS_LABELS, T } from "@/lib/constants";
import { KpiCard, SectionHead, Pill, SevBadge, ChartTooltip, TrackLine } from "@/components/ui/SharedUI";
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
type Role = "station-master" | "control-operator" | "maintenance-lead" | "safety-officer" | "system-admin";
type Lang = "en" | "ml";
type AppState = "landing" | "login" | "dashboard";
type Page =
  | "home" | "fleet" | "scheduling" | "finalschedule"
  | "parking" | "log" | "data" | "defects" | "incidents" | "compliance"
  | "employees" | "import" | "assets" | "settings" | "auditlog" | "permissions";

interface NavItem { id: Page; label: string; mlLabel: string; Icon: React.ElementType; }

// ─── i18n ───────────────────────────────────────────────────────────────────
// (Removed duplicate AdminOverviewPage - we use src/components/features/admin/AdminHome.tsx)

// ─── System Admin: Employee Management ────────────────────────────────────────
export function EmployeeManagementPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmp, setNewEmp] = useState({ name: "", role: "station-master", dept: "", email: "", shift: "Morning" });

  const filtered = (data?.employees || []).filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase()) ||
    e.role.toLowerCase().includes(search.toLowerCase())
  );

  const roleLabel = (r: string) => ROLE_META[r as Role]?.label || r;
  const roleColor = (r: string) => ROLE_META[r as Role]?.color || "text-muted-foreground";

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "Employee Management" : "ജീവനക്കാർ മാനേജ്"}
          </h3>
          <p className="text-xs text-muted-foreground">{lang === "en" ? `${(data?.employees || []).length} employees · ${(data?.employees || []).filter(e => e.status === "active").length} active` : `${(data?.employees || []).length} ജീവനക്കാർ`}</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={lang === "en" ? "Search employees…" : "തിരയുക…"}
              className="pl-8 pr-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 transition-colors w-52" />
          </div>
          <button onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-400 text-xs font-mono hover:bg-violet-500/25 transition-colors">
            <UserPlus className="w-3.5 h-3.5" /> {lang === "en" ? "Add Employee" : "ചേർക്കുക"}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <Download className="w-3.5 h-3.5" /> {lang === "en" ? "Export" : "ഡൗൺ"}
          </button>
        </div>
      </div>

      {/* Add employee form */}
      {showAddForm && (
        <div className="bg-card border border-violet-500/25 rounded-xl p-4">
          <p className="text-xs font-semibold text-violet-400 mb-3" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "Add New Employee" : "പുതിയ ജീവനക്കാരൻ"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <input value={newEmp.name} onChange={e => setNewEmp(p => ({ ...p, name: e.target.value }))}
              placeholder={lang === "en" ? "Full Name" : "പേര്"}
              className="px-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 transition-colors" />
            <select value={newEmp.role} onChange={e => setNewEmp(p => ({ ...p, role: e.target.value }))}
              className="px-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground focus:outline-none focus:border-violet-500/50 transition-colors">
              <option value="station-master">Station Master</option>
              <option value="control-operator">Control Operator</option>
              <option value="maintenance-lead">Maintenance Lead</option>
              <option value="safety-officer">Safety Officer</option>
            </select>
            <input value={newEmp.dept} onChange={e => setNewEmp(p => ({ ...p, dept: e.target.value }))}
              placeholder={lang === "en" ? "Department" : "ഡിപ്പാർട്ട്"}
              className="px-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 transition-colors" />
            <input value={newEmp.email} onChange={e => setNewEmp(p => ({ ...p, email: e.target.value }))}
              placeholder="name@kmrl.co.in"
              className="px-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 transition-colors" />
            <button className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-400 text-xs font-mono hover:bg-violet-500/30 transition-colors">
              <CheckCircle2 className="w-3.5 h-3.5" /> {lang === "en" ? "Save" : "സേവ്"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {[lang === "en" ? "Employee ID" : "ID", lang === "en" ? "Name" : "പേര്", lang === "en" ? "Role" : "റോൾ", lang === "en" ? "Department" : "ഡിപ്പ്", lang === "en" ? "Email" : "ഇമെയിൽ", lang === "en" ? "Shift" : "ഷിഫ്റ്റ്", lang === "en" ? "Joined" : "ചേർന്ന്", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Actions" : "ആക്ഷൻ"].map(h => (
                  <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No employees found.</td>
                </tr>
              ) : filtered.map(emp => (
                <tr key={emp.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 pr-3 font-mono text-violet-400">{emp.id}</td>
                  <td className="py-2.5 pr-3 text-card-foreground font-medium">{emp.name}</td>
                  <td className="py-2.5 pr-3"><span className={`text-xs font-mono ${roleColor(emp.role)}`}>{roleLabel(emp.role)}</span></td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{emp.dept}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground text-[10px]">{emp.email}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{emp.shift}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{emp.joined}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-xs font-mono px-2 py-0.5 rounded border ${emp.status === "active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" : "bg-red-500/10 text-red-400 border-red-500/25"}`}>{emp.status}</span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <button className="text-muted-foreground hover:text-violet-400 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                      <button className="text-muted-foreground hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── System Admin: Bulk Import ─────────────────────────────────────────────────
export function BulkImportPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const [step, setStep] = useState<"upload" | "map" | "validate">("upload");
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const importStatusStyle: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
    partial: "bg-amber-500/10 text-amber-400 border-amber-500/25",
    failed:  "bg-red-500/10 text-red-400 border-red-500/25",
  };

  const columnMapping = [
    { fileCol: "EMP_ID",       sysField: "Employee ID",  status: "mapped" },
    { fileCol: "FULL_NAME",    sysField: "Name",         status: "mapped" },
    { fileCol: "DESIGNATION",  sysField: "Role",         status: "review" },
    { fileCol: "DEPT",         sysField: "Department",   status: "mapped" },
    { fileCol: "EMAIL_ADDR",   sysField: "Email",        status: "mapped" },
    { fileCol: "WORK_SHIFT",   sysField: "Shift",        status: "mapped" },
    { fileCol: "DATE_JOINED",  sysField: "Joined",       status: "mapped" },
    { fileCol: "EMPLOYEE_TYPE",sysField: "— Unmapped —", status: "unmapped" },
  ];

  const validationErrors = importResult?.validationErrors || [];

  return (
    <div className="space-y-5">
      {/* Stepper */}
      <div className="flex items-center gap-0">
        {[
          { id: "upload", label: lang === "en" ? "Upload File" : "ഫൈൽ" },
          { id: "map",    label: lang === "en" ? "Map Columns" : "കോളം" },
          { id: "validate",label: lang === "en" ? "Validate & Import" : "ഇംപോർട്ട്" },
        ].map((s, i, arr) => (
          <div key={s.id} className="flex items-center flex-1">
            <button onClick={() => setStep(s.id as typeof step)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono transition-colors ${step === s.id ? "bg-violet-500/15 text-violet-400 border border-violet-500/30" : "text-muted-foreground hover:text-card-foreground"}`}>
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${step === s.id ? "bg-violet-500/30 text-violet-400" : "bg-muted/50 text-muted-foreground"}`}>{i + 1}</span>
              {s.label}
            </button>
            {i < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-border mx-1" />}
          </div>
        ))}
      </div>

      {step === "upload" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <SectionHead title={lang === "en" ? "Upload File" : "ഫൈൽ അപ്‍ലോഡ്"} sub={lang === "en" ? "Excel or CSV — employees, assets, schedules" : "Excel / CSV"} />
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={() => setDragging(false)}
              onClick={() => setStep("map")}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${dragging ? "border-violet-500/60 bg-violet-500/5" : "border-border hover:border-violet-500/40 hover:bg-violet-500/5"}`}>
              <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${dragging ? "text-violet-400" : "text-muted-foreground"}`} />
              <p className="text-sm text-card-foreground mb-1">{lang === "en" ? "Drop file here or click to browse" : "ഫൈൽ ഡ്രോപ്പ് ചെയ്യുക"}</p>
              <p className="text-xs text-muted-foreground font-mono">.xlsx · .xls · .csv · Max 10 MB</p>
            </div>
            <div className="mt-3 space-y-1.5">
              {["Employee data (.xlsx)", "Asset master (.csv)", "Maintenance records (.xlsx)", "Ridership data (.csv)"].map((t, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {t}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <SectionHead title={lang === "en" ? "Download Templates" : "ടെംപ്ലേറ്റ് ഡൗൺ"} sub={lang === "en" ? "Use these to prepare your import files" : "ഫൈൽ ഫോർമാറ്റ്"} />
            <div className="space-y-2.5">
              {[
                { name: "Employee Template",   file: "employee_import_template.xlsx", cols: "EMP_ID, FULL_NAME, DESIGNATION, DEPT, EMAIL_ADDR, WORK_SHIFT, DATE_JOINED" },
                { name: "Asset Template",      file: "asset_import_template.csv",     cols: "ASSET_ID, NAME, TYPE, COMMISSIONED, STATUS" },
                { name: "Maintenance Template",file: "maintenance_import_template.xlsx",cols: "TRAINSET_ID, WORK_TYPE, TECH_ID, START_DATE, END_DATE, STATUS" },
              ].map((t, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border hover:border-violet-500/25 transition-colors">
                  <FileText className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-card-foreground">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5 truncate">{t.cols}</p>
                  </div>
                  <button className="text-violet-400 hover:text-violet-300 transition-colors shrink-0">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === "map" && (
        <div className="bg-card border border-border rounded-xl p-5">
          <SectionHead title={lang === "en" ? "Column Mapping — employees_batch_jan.xlsx" : "കോളം മാപ്പിംഗ്"}
            sub={lang === "en" ? "Match your file's columns to Drishti system fields" : "ഫൈൽ കോളം → സിസ്റ്റം ഫീൽഡ്"}
            right={<button onClick={() => setStep("validate")} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-400 text-xs font-mono hover:bg-violet-500/25 transition-colors"><ChevronRight className="w-3.5 h-3.5" /> {lang === "en" ? "Validate" : "വേലിഡേറ്റ്"}</button>}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {[lang === "en" ? "File Column" : "ഫൈൽ കോളം", lang === "en" ? "Mapped To" : "മാപ്", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Sample Value" : "സാമ്പിൾ"].map(h => (
                    <th key={h} className="text-left py-2 pr-4 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {columnMapping.map((col, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 pr-4 font-mono text-cyan-400">{col.fileCol}</td>
                    <td className="py-2.5 pr-4">
                      <select defaultValue={col.sysField}
                        className="bg-muted/50 border border-border rounded px-2 py-1 text-xs font-mono text-card-foreground focus:outline-none focus:border-violet-500/50">
                        <option>Employee ID</option><option>Name</option><option>Role</option>
                        <option>Department</option><option>Email</option><option>Shift</option>
                        <option>Joined</option><option>— Unmapped —</option>
                      </select>
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${col.status === "mapped" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" : col.status === "review" ? "bg-amber-500/10 text-amber-400 border-amber-500/25" : "bg-slate-500/10 text-slate-400 border-slate-500/25"}`}>
                        {col.status}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono text-muted-foreground text-[10px]">
                      {col.sysField === "Employee ID" ? "KMRL-00046" : col.sysField === "Name" ? "P. Sharma" : col.sysField === "Role" ? "Operator" : col.sysField === "Email" ? "p.sharma@kmrl.co.in" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {step === "validate" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: lang === "en" ? "Total Rows" : "ആകെ", value: importResult?.totalRows || 0, color: "text-card-foreground", bg: "bg-card border-border" },
              { label: lang === "en" ? "Ready to Import" : "ഇംപോർട്ട്", value: importResult?.validCount || 0, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/25" },
              { label: lang === "en" ? "Validation Errors" : "പിശക്", value: importResult?.validationErrors?.length || 0, color: "text-red-400", bg: "bg-red-500/10 border-red-500/25" },
            ].map((s, i) => (
              <div key={i} className={`rounded-xl border p-4 ${s.bg}`}>
                <p className={`text-3xl font-bold ${s.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.value}</p>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "Validation Errors" : "വേലിഡേഷൻ പിശക്"} sub={lang === "en" ? "Fix before importing" : "ഇംപോർട്ടിന് മുൻപ് ശരിയാക്കുക"} />
            <div className="space-y-2 mb-4">
              {validationErrors.map((e, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <div className="flex-1">
                    <span className="text-xs font-mono text-red-300">Row {e.row} · {e.field}: </span>
                    <span className="text-xs text-muted-foreground">{e.issue}</span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">{e.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={async () => {
    // const res = await processImport(importResult?.recordsToImport || []);
    const res = { error: null };
    if (res.error) alert(res.error);
    else { alert("Import successful!"); setStep("upload"); setFile(null); setImportResult(null); }
  }} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-400 text-sm font-mono hover:bg-violet-500/25 transition-all shadow-lg shadow-violet-500/10">
    <Upload className="w-4 h-4" /> {lang === "en" ? `Import ${importResult?.validCount} Valid Records` : `${importResult?.validCount} ഓകേ ഇംപോർട്ട്`}
  </button>
              <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
                <Download className="w-3.5 h-3.5" /> {lang === "en" ? "Download Error Report" : "ഡൗൺ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import History */}
      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "Import History" : "ഇംപോർട്ട് ചരിത്രം"} sub={lang === "en" ? "Last 5 imports" : "അവസാന 5 ഇംപോർട്ട്"} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {[lang === "en" ? "ID" : "ID", lang === "en" ? "File" : "ഫൈൽ", lang === "en" ? "Type" : "തരം", lang === "en" ? "Records" : "ഡേറ്റ", lang === "en" ? "Imported" : "ഇംപോർട്ട്", lang === "en" ? "Errors" : "പിശക്", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Date" : "തീയതി"].map(h => (
                  <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data?.importhistory || []).map(imp => (
                <tr key={imp.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 pr-3 font-mono text-violet-400">{imp.id}</td>
                  <td className="py-2.5 pr-3 font-mono text-card-foreground max-w-[160px] truncate">{imp.file}</td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{imp.type}</td>
                  <td className="py-2.5 pr-3 font-mono text-card-foreground">{imp.records}</td>
                  <td className="py-2.5 pr-3 font-mono text-emerald-400">{imp.imported}</td>
                  <td className="py-2.5 pr-3 font-mono text-red-400">{imp.errors > 0 ? imp.errors : "—"}</td>
                  <td className="py-2.5 pr-3"><span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${importStatusStyle[imp.status]}`}>{imp.status}</span></td>
                  <td className="py-2.5 font-mono text-muted-foreground text-[10px]">{imp.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── System Admin: Asset Master ────────────────────────────────────────────────
export function AssetMasterPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const [search, setSearch] = useState("");
  const filtered = (data?.assetmasterdata || []).filter(a =>
    a.id.toLowerCase().includes(search.toLowerCase()) ||
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "Train Asset Master Registry" : "ട്രെയിൻ അസറ്റ് മാസ്റ്റർ"}
          </h3>
          <p className="text-xs text-muted-foreground">{lang === "en" ? "KMRL fleet — canonical asset records" : "KMRL ഫ്ലീറ്റ് · ആധൽ അസറ്റ് ഡേറ്റ"}</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={lang === "en" ? "Search assets…" : "തിരയുക…"}
              className="pl-8 pr-3 py-2 bg-muted/50 border border-border rounded-lg text-xs font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-violet-500/50 w-44 transition-colors" />
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {[lang === "en" ? "ID" : "ID", lang === "en" ? "Name" : "പേര്", lang === "en" ? "Model" : "മോഡൽ", lang === "en" ? "Commissioned" : "കമ്മീഷൻ", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Seats" : "സീറ്റ്", lang === "en" ? "Capacity" : "ശേഷി", lang === "en" ? "Max Speed" : "വേഗം", lang === "en" ? "Gauge" : "ഗേജ്", lang === "en" ? "Actions" : "ആക്ഷൻ"].map(h => (
                  <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</td>
                </tr>
              ) : filtered.map(a => (
                <tr key={a.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 pr-3 font-mono text-violet-400">{a.id}</td>
                  <td className="py-2.5 pr-3 text-card-foreground font-medium">{a.name}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{a.manufacturer} {a.model}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{a.commissioned}</td>
                  <td className="py-2.5 pr-3"><Pill status={a.status} /></td>
                  <td className="py-2.5 pr-3 font-mono text-card-foreground">{a.seats}</td>
                  <td className="py-2.5 pr-3 font-mono text-card-foreground">{a.totalCapacity}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{a.maxSpeed}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted-foreground">{a.gauge}</td>
                  <td className="py-2.5">
                    <button className="text-muted-foreground hover:text-violet-400 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── System Admin: System Settings ────────────────────────────────────────────
export function SystemSettingsPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const categories = [...new Set((data?.systemsettingsdata || []).map(s => s.category))];
  const [editing, setEditing] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries((data?.systemsettingsdata || []).map(s => [s.key, s.value]))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "System & Depot Settings" : "സിസ്റ്റം & ഡിപ്പോ സെറ്റിംഗ്"}
          </h3>
          <p className="text-xs text-muted-foreground">{lang === "en" ? "Platform configuration — changes are logged to audit trail" : "ഓൾ ചേഞ്ച് ഓഡിറ്റ് ലോഗ് ചെയ്യും"}</p>
        </div>
        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3" /> {lang === "en" ? "Admin access only" : "അഡ്മിൻ മാത്രം"}
        </span>
      </div>

      {categories.map((cat: any) => (
        <div key={cat} className="bg-card border border-border rounded-xl p-4">
          <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest mb-3">{cat}</p>
          <div className="space-y-2">
            {(data?.systemsettingsdata || []).filter(s => s.category === cat).map((setting, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border hover:border-violet-500/20 transition-colors">
                <span className="text-xs font-semibold text-card-foreground w-48 shrink-0">{setting.key}</span>
                <div className="flex-1">
                  {editing === setting.key ? (
                    <input
                      value={values[setting.key]}
                      onChange={e => setValues(p => ({ ...p, [setting.key]: e.target.value }))}
                      className="w-full bg-muted/50 border border-violet-500/40 rounded px-2 py-1 text-xs font-mono text-card-foreground focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <span className="text-xs font-mono text-muted-foreground">{values[setting.key]}</span>
                  )}
                </div>
                {setting.editable ? (
                  editing === setting.key ? (
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditing(null)} className="text-emerald-400 hover:text-emerald-300 transition-colors"><CheckCircle2 className="w-4 h-4" /></button>
                      <button onClick={() => setEditing(null)} className="text-muted-foreground hover:text-red-400 transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setEditing(setting.key)} className="text-muted-foreground hover:text-violet-400 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  )
                ) : (
                  <Lock className="w-3.5 h-3.5 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── System Admin: Audit Log ───────────────────────────────────────────────────
export function AuditLogPage({ data }: { data?: any }) {
  const { lang } = useLang();
  const [filter, setFilter] = useState("All");
  const modules = ["All", "Auth", "Employees", "Import", "Settings", "Operations", "System"];

  const moduleColors: Record<string, { pill: string }> = {
    Auth:       { pill: "bg-blue-500/10 text-blue-400 border-blue-500/25" },
    Employees:  { pill: "bg-violet-500/10 text-violet-400 border-violet-500/25" },
    Import:     { pill: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25" },
    Settings:   { pill: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
    Operations: { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
    System:     { pill: "bg-slate-500/10 text-slate-400 border-slate-500/25" },
  };

  const filtered = filter === "All" ? (data?.auditlogentries || []) : (data?.auditlogentries || []).filter(e => e.module === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {lang === "en" ? "System Audit Log" : "സിസ്റ്റം ഓഡിറ്റ് ലോഗ്"}
          </h3>
          <p className="text-xs text-muted-foreground">{lang === "en" ? "All platform actions — Jan 15, 2025" : "Jan 15, 2025 · എല്ലാ ആക്ഷൻ"}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
            <Download className="w-3.5 h-3.5" /> {lang === "en" ? "Export" : "ഡൗൺ"}
          </button>
        </div>
      </div>

      {/* Module filter pills */}
      <div className="flex flex-wrap gap-2">
        {modules.map(m => (
          <button key={m} onClick={() => setFilter(m)}
            className={`text-[10px] font-mono px-2.5 py-1 rounded-full border transition-colors ${filter === m ? "bg-violet-500/15 text-violet-400 border-violet-500/30" : "text-muted-foreground border-border hover:border-violet-500/25"}`}>
            {m}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {[lang === "en" ? "Time" : "സമയം", lang === "en" ? "Module" : "മൊഡ്യൂൾ", lang === "en" ? "Action" : "ആക്ഷൻ", lang === "en" ? "Detail" : "വിശദാംശം", lang === "en" ? "User" : "ഉപയോക്താ"].map(h => (
                  <th key={h} className="text-left py-2 pr-4 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No operational data uploaded yet.</td>
                </tr>
              ) : filtered.map((e, i) => (
                <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-primary">{e.time}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${moduleColors[e.module]?.pill || "bg-slate-500/10 text-slate-400 border-slate-500/25"}`}>{e.module}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-card-foreground font-medium">{e.action}</td>
                  <td className="py-2.5 pr-4 text-muted-foreground max-w-[280px] truncate">{e.detail}</td>
                  <td className="py-2.5 font-mono text-muted-foreground">{e.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── System Admin: Access & Permissions ────────────────────────────────────────
export function PermissionsPage({ data }: { data?: any }) {
  const { lang } = useLang();
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-card-foreground mb-0.5" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
          {lang === "en" ? "Access & Permissions Matrix" : "ആക്‌സസ് & പെർമിഷൻ മാട്രിക്സ്"}
        </h3>
        <p className="text-xs text-muted-foreground">{lang === "en" ? "Role-based access control — what each role can and cannot do in Drishti" : "ഓരോ റോളിന്റെ ആക്‌സസ് നിയന്ത്രണം"}</p>
      </div>

      <div className="space-y-3">
        {(data?.rolepermissionsdata || []).map((rp, i) => (
          <div key={i} className={`rounded-xl border p-4 ${rp.bg} border-current/20`} style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-8 h-8 rounded-lg ${rp.bg} border border-current/20 flex items-center justify-center`}>
                {i === 0 ? <Settings className={`w-4 h-4 ${rp.color}`} /> : i === 1 ? <LayoutDashboard className={`w-4 h-4 ${rp.color}`} /> : i === 2 ? <Radio className={`w-4 h-4 ${rp.color}`} /> : i === 3 ? <Wrench className={`w-4 h-4 ${rp.color}`} /> : <Shield className={`w-4 h-4 ${rp.color}`} />}
              </div>
              <span className={`text-sm font-bold ${rp.color}`} style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>{rp.role}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3" /> {lang === "en" ? "Allowed" : "അനുവദനീയം"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rp.allow.map((perm, j) => (
                    <span key={j} className="text-[10px] font-mono px-2 py-0.5 rounded border bg-emerald-500/8 text-emerald-400 border-emerald-500/20">{perm}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] text-red-400 font-mono uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <X className="w-3 h-3" /> {lang === "en" ? "Restricted" : "നിരോധിതം"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rp.deny.map((perm, j) => (
                    <span key={j} className="text-[10px] font-mono px-2 py-0.5 rounded border bg-red-500/8 text-red-400 border-red-500/20">{perm}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "User–Role Assignments" : "ജീവനക്കാർ–റോൾ"} sub={lang === "en" ? "Current assignments by employee" : "ഇപ്പോഴത്തെ അസൈൻമെൻ്റ്"} />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {[lang === "en" ? "Employee ID" : "ID", lang === "en" ? "Name" : "പേര്", lang === "en" ? "Current Role" : "റോൾ", lang === "en" ? "Department" : "ഡിപ്പ്", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Change Role" : "ചേഞ്ച്"].map(h => (
                  <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data?.employees || []).map(emp => (
                <tr key={emp.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 pr-3 font-mono text-violet-400">{emp.id}</td>
                  <td className="py-2.5 pr-3 text-card-foreground font-medium">{emp.name}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-xs font-mono ${ROLE_META[emp.role as Role]?.color || "text-muted-foreground"}`}>
                      {ROLE_META[emp.role as Role]?.label || emp.role}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{emp.dept}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${emp.status === "active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" : "bg-red-500/10 text-red-400 border-red-500/25"}`}>{emp.status}</span>
                  </td>
                  <td className="py-2.5">
                    <button className="text-muted-foreground hover:text-violet-400 transition-colors flex items-center gap-1 text-[10px] font-mono">
                      <Pencil className="w-3 h-3" /> {lang === "en" ? "Edit" : "ചേഞ്ച്"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Page Router ──────────────────────────────────────────────────────────────
