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
import React from "react";

// ─── Types ─────────────────────────────────────────────────────────────────
type Role = "station-master" | "control-operator" | "maintenance-lead" | "safety-officer" | "system-admin";
type Page =
  | "home" | "fleet" | "scheduling" | "finalschedule"
  | "parking" | "log" | "data" | "defects" | "incidents" | "compliance"
  | "employees" | "import" | "assets" | "settings" | "auditlog" | "permissions";

interface NavItem { id: Page; label: string; mlLabel: string; Icon: React.ElementType; }

// ─── i18n ───────────────────────────────────────────────────────────────────

export const T = {
  en: {
    appName: "Drishti", tagline: "Metro Operations Intelligence",
    kmrl: "Kochi Metro Rail Limited",
    heroTitle: "Powering Smarter Decisions Behind Every Journey",
    heroSub: "Fitness certificates, job cards, mileage, live positions — every operational signal flows into one validated pipeline that turns raw data into the schedules, alerts, and readiness calls Kochi Metro runs on.",
    dataPipelineLabel: "One pipeline, every data source",
    getStarted: "Access Platform",
    loginTitle: "Secure Login", selectRole: "Select Your Role",
    employeeId: "Employee ID", email: "Email Address",
    login: "Login to Drishti", logout: "Logout",
    home: "Home", fleet: "Fleet Dashboard", scheduling: "AI Scheduling",
    finalSchedule: "Final Schedule", parking: "Parking & Cleaning",
    log: "Operational Log", data: "Data & Operations",
    defects: "Defect Register", incidents: "Incidents & Alerts",
    compliance: "Compliance",
    trainsets: "Trainsets", ready: "Ready", inService: "In Service",
    standby: "Standby", maintenance: "Under Maintenance", cleaning: "Cleaning",
    defective: "Defective", total: "Total", today: "Today", status: "Status",
    upload: "Upload", download: "Download", approve: "Approve", reject: "Reject",
    export: "Export", filter: "Filter", search: "Search", refresh: "Refresh",
    stationMaster: "Station Master", controlOperator: "Control Operator",
    maintenanceLead: "Maintenance Lead", safetyOfficer: "Safety Officer",
    lastUpdated: "Live · Updated just now",

    // Homepage — extended sections
    exploreCta: "See what's inside",
    statOnTime: "On-time performance", statStations: "Stations connected",
    statRoles: "Role-based command views", statLive: "Real-time telemetry",

    featuresEyebrow: "Platform", featuresTitle: "Every module KMRL operations runs on",
    featuresSub: "Six systems, one login — built from the ground up around how KMRL actually works.",
    feature1Title: "Real-time fleet intelligence", feature1Desc: "Live train positions, headway, and on-time performance across the network, refreshed continuously.",
    feature2Title: "AI-powered readiness scoring", feature2Desc: "Every trainset gets a live readiness score and a SERVICE, STANDBY, or MAINTENANCE call — with the reasons behind each recommendation.",
    feature3Title: "Safety & compliance", feature3Desc: "Incident logs, severity tracking, and compliance checks — with a full audit trail for every action.",
    feature4Title: "Maintenance & defects", feature4Desc: "Defect registers, IBL and parking allocation, and repair tracking for the whole fleet.",
    feature5Title: "Validated bulk data operations", feature5Desc: "Upload fitness certificates, job cards, mileage, and stabling data from Excel or CSV — mapped and validated automatically before they reach a dashboard.",
    feature6Title: "Bilingual by design", feature6Desc: "Every dashboard, alert, and form works in Malayalam and English, switchable at any time.",

    howEyebrow: "How it works", howTitle: "One login. Five command centers.",
    howSub: "Every crew member signs in the same way, and lands somewhere built specifically for their job.",
    step1Title: "Sign in", step1Desc: "Pick your role and verify with your employee ID and KMRL email address.",
    step2Title: "Land on your dashboard", step2Desc: "Each role opens straight into the views it needs — nothing to configure, nothing to dig for.",
    step3Title: "Watch it update live", step3Desc: "Fleet telemetry, imports, and alerts refresh continuously in the background.",
    step4Title: "Act from the dashboard", step4Desc: "Approve schedules, log incidents, flag defects — every action is recorded to the audit log.",

    rolesEyebrow: "Access", rolesTitle: "Built for every role at KMRL",
    rolesSub: "Five logins, five different platforms — each one showing exactly what that role needs to act on.",

    ctaTitle: "Ready to see your dashboard?", ctaSub: "Sign in with your KMRL employee ID and email address.",
    ctaNote: "Used daily across station control, fleet maintenance, and safety operations.",
  },
  ml: {
    appName: "ദൃഷ്ടി", tagline: "മെട്രോ ഓപ്പറേഷൻ ഇന്റലിജൻസ്",
    kmrl: "കൊച്ചി മെട്രോ റെയിൽ ലിമിറ്റഡ്",
    heroTitle: "ഓരോ യാത്രയ്ക്കും പിന്നിൽ മികച്ച തീരുമാനങ്ങൾ",
    heroSub: "ഫിറ്റ്നസ് സർട്ടിഫിക്കറ്റുകൾ, ജോബ് കാർഡുകൾ, മൈലേജ്, തത്സമയ പൊസിഷനുകൾ — എല്ലാ ഓപ്പറേഷൻ ഡേറ്റയും ഒരു വാലിഡേറ്റഡ് പൈപ്പ്‌ലൈനിലേക്ക് ഒഴുകുന്നു, അത് കൊച്ചി മെട്രോയുടെ ഷെഡ്യൂളുകളും അലേർട്ടുകളും റെഡിനെസ് തീരുമാനങ്ങളും ആക്കി മാറ്റുന്നു.",
    dataPipelineLabel: "ഒരു പൈപ്പ്‌ലൈൻ, എല്ലാ ഡേറ്റയും",
    getStarted: "പ്ലാറ്റ്ഫോം ആക്‌സസ്",
    loginTitle: "സുരക്ഷിത ലോഗിൻ", selectRole: "നിങ്ങളുടെ റോൾ തിരഞ്ഞെടുക്കുക",
    employeeId: "ജീവനക്കാരൻ ID", email: "ഇമെയിൽ",
    login: "ദൃഷ്ടിയിൽ ലോഗിൻ", logout: "ലോഗൗട്ട്",
    home: "ഹോം", fleet: "ഫ്ലീറ്റ്", scheduling: "AI ഷെഡ്യൂൾ",
    finalSchedule: "അന്തിമ ഷെഡ്യൂൾ", parking: "പാർക്കിംഗ്",
    log: "ലോഗ്", data: "ഡേറ്റ",
    defects: "ഡിഫക്ട്", incidents: "ഇൻസിഡൻ്റ്",
    compliance: "കംപ്ലയൻസ്",
    trainsets: "ട്രെയിൻ", ready: "തയ്യാർ", inService: "സേവനത്തിൽ",
    standby: "സ്റ്റാൻഡ്‌ബൈ", maintenance: "അറ്റകുറ്റ", cleaning: "ക്ലീൻ",
    defective: "തകരാർ", total: "ആകെ", today: "ഇന്ന്", status: "സ്ഥിതി",
    upload: "അപ്‍ലോഡ്", download: "ഡൗൺലോഡ്", approve: "അംഗീകരിക്കുക",
    reject: "നിരസിക്കുക", export: "എക്‌സ്‌പോർട്ട്", filter: "ഫിൽറ്റർ",
    search: "തിരയുക", refresh: "റിഫ്രഷ്",
    stationMaster: "സ്റ്റേഷൻ മാസ്റ്റർ", controlOperator: "കൺട്രോൾ ഓപ്പറേറ്റർ",
    maintenanceLead: "മെയിൻ്റനൻസ് ലീഡ്", safetyOfficer: "സേഫ്റ്റി ഓഫീസർ",
    lastUpdated: "ലൈവ് · ഇപ്പോൾ അപ്‌ഡേറ്റ്",

    // Homepage — extended sections
    exploreCta: "എന്തൊക്കെ ഉണ്ടെന്ന് കാണുക",
    statOnTime: "ഓൺ-ടൈം പെർഫോമൻസ്", statStations: "ബന്ധിപ്പിച്ച സ്റ്റേഷനുകൾ",
    statRoles: "റോൾ അടിസ്ഥാനത്തിലുള്ള ഡാഷ്ബോർഡുകൾ", statLive: "തത്സമയ ടെലിമെട്രി",

    featuresEyebrow: "പ്ലാറ്റ്ഫോം", featuresTitle: "KMRL ഓപ്പറേഷൻസ് പ്രവർത്തിക്കുന്ന എല്ലാ മൊഡ്യൂളുകളും",
    featuresSub: "ആറ് സിസ്റ്റങ്ങൾ, ഒരു ലോഗിൻ — KMRL യഥാർത്ഥത്തിൽ പ്രവർത്തിക്കുന്ന രീതി അനുസരിച്ച് നിർമ്മിച്ചത്.",
    feature1Title: "യഥാർത്ഥ സമയ ഫ്ലീറ്റ് ഇന്റലിജൻസ്", feature1Desc: "നെറ്റ്‌വർക്കിലുടനീളമുള്ള ട്രെയിൻ പൊസിഷനുകൾ, ഹെഡ്‌വേ, ഓൺ-ടൈം പെർഫോമൻസ് തുടർച്ചയായി അപ്‌ഡേറ്റ് ചെയ്യുന്നു.",
    feature2Title: "AI-അധിഷ്ഠിത റെഡിനെസ് സ്കോറിംഗ്", feature2Desc: "ഓരോ ട്രെയിനിനും ഒരു ലൈവ് റെഡിനെസ് സ്കോറും SERVICE, STANDBY, MAINTENANCE എന്നിവയിലൊരു ശുപാർശയും — കാരണങ്ങൾ സഹിതം.",
    feature3Title: "സേഫ്റ്റി & കംപ്ലയൻസ്", feature3Desc: "ഇൻസിഡന്റ് ലോഗുകൾ, സെവിരിറ്റി ട്രാക്കിംഗ്, കംപ്ലയൻസ് ചെക്കുകൾ — എല്ലാ ആക്ഷനുകൾക്കും ഓഡിറ്റ് ട്രെയിൽ.",
    feature4Title: "മെയിന്റനൻസ് & ഡിഫക്ട്", feature4Desc: "ഡിഫക്ട് രജിസ്റ്ററുകൾ, IBL & പാർക്കിംഗ് അലോക്കേഷൻ, ഫ്ലീറ്റ് മുഴുവനുമുള്ള റിപ്പയർ ട്രാക്കിംഗ്.",
    feature5Title: "വാലിഡേറ്റഡ് ബൾക്ക് ഡേറ്റ ഓപ്പറേഷൻസ്", feature5Desc: "ഫിറ്റ്നസ് സർട്ടിഫിക്കറ്റുകൾ, ജോബ് കാർഡുകൾ, മൈലേജ്, സ്റ്റാബ്ലിംഗ് ഡേറ്റ എന്നിവ Excel അല്ലെങ്കിൽ CSV-ൽ നിന്ന് അപ്‌ലോഡ് ചെയ്യുക — ഡാഷ്ബോർഡിൽ എത്തും മുൻപ് സ്വയമേവ മാപ്പ് ചെയ്ത് സാധൂകരിക്കുന്നു.",
    feature6Title: "ദ്വിഭാഷാ രൂപകൽപ്പന", feature6Desc: "എല്ലാ ഡാഷ്ബോർഡും അലേർട്ടും ഫോമും മലയാളത്തിലും ഇംഗ്ലീഷിലും പ്രവർത്തിക്കുന്നു, എപ്പോൾ വേണമെങ്കിലും മാറ്റാം.",

    howEyebrow: "എങ്ങനെ പ്രവർത്തിക്കുന്നു", howTitle: "ഒരു ലോഗിൻ. അഞ്ച് കമാൻഡ് സെന്ററുകൾ.",
    howSub: "എല്ലാ ജീവനക്കാരും ഒരേ രീതിയിൽ ലോഗിൻ ചെയ്യുന്നു, അവരവരുടെ ജോലിക്കായി പ്രത്യേകം നിർമ്മിച്ച ഇടത്തിൽ എത്തുന്നു.",
    step1Title: "ലോഗിൻ ചെയ്യുക", step1Desc: "നിങ്ങളുടെ റോൾ തിരഞ്ഞെടുത്ത് എംപ്ലോയി ID, KMRL ഇമെയിൽ ഉപയോഗിച്ച് സ്ഥിരീകരിക്കുക.",
    step2Title: "നിങ്ങളുടെ ഡാഷ്ബോർഡിൽ എത്തുക", step2Desc: "ഓരോ റോളും അതിന് ആവശ്യമായ വ്യൂവിലേക്ക് നേരിട്ട് തുറക്കുന്നു — ക്രമീകരിക്കേണ്ട ആവശ്യമില്ല.",
    step3Title: "തത്സമയം അപ്‌ഡേറ്റ് കാണുക", step3Desc: "ഫ്ലീറ്റ് ടെലിമെട്രി, ഇംപോർട്ടുകൾ, അലേർട്ടുകൾ എന്നിവ പശ്ചാത്തലത്തിൽ തുടർച്ചയായി അപ്‌ഡേറ്റ് ചെയ്യുന്നു.",
    step4Title: "ഡാഷ്ബോർഡിൽ നിന്ന് പ്രവർത്തിക്കുക", step4Desc: "ഷെഡ്യൂളുകൾ അംഗീകരിക്കുക, ഇൻസിഡന്റുകൾ ലോഗ് ചെയ്യുക, ഡിഫക്ടുകൾ ഫ്ലാഗ് ചെയ്യുക — എല്ലാം ഓഡിറ്റ് ലോഗിൽ രേഖപ്പെടുത്തുന്നു.",

    rolesEyebrow: "ആക്‌സസ്", rolesTitle: "KMRL-ലെ ഓരോ റോളിനും വേണ്ടി നിർമ്മിച്ചത്",
    rolesSub: "അഞ്ച് ലോഗിനുകൾ, അഞ്ച് വ്യത്യസ്ത പ്ലാറ്റ്ഫോമുകൾ — ഓരോന്നും ആ റോളിന് വേണ്ട കാര്യങ്ങൾ കൃത്യമായി കാണിക്കുന്നു.",

    ctaTitle: "നിങ്ങളുടെ ഡാഷ്ബോർഡ് കാണാൻ തയ്യാറാണോ?", ctaSub: "നിങ്ങളുടെ KMRL എംപ്ലോയി ID, ഇമെയിൽ ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക.",
    ctaNote: "സ്റ്റേഷൻ കൺട്രോൾ, ഫ്ലീറ്റ് മെയിന്റനൻസ്, സേഫ്റ്റി ഓപ്പറേഷൻസ് എന്നിവയിൽ ദിവസവും ഉപയോഗിക്കുന്നു.",
  }
};


// ─── Role Nav ───────────────────────────────────────────────────────────────
export const ROLE_NAV: Record<Role, NavItem[]> = {
  "station-master": [
    { id: "home",          label: "Operations Hub",   mlLabel: "ഓപ്പറേഷൻ ഹബ്",      Icon: LayoutDashboard },
    { id: "fleet",         label: "Fleet Dashboard",  mlLabel: "ഫ്ലീറ്റ് ഡാഷ്ബോർഡ്",  Icon: Train },
    { id: "scheduling",    label: "AI Scheduling",    mlLabel: "AI ഷെഡ്യൂളിംഗ്",     Icon: Cpu },
    { id: "finalschedule", label: "Final Schedule",   mlLabel: "അന്തിമ ഷെഡ്യൂൾ",     Icon: Calendar },
    { id: "parking",       label: "Parking & Cleaning", mlLabel: "പാർക്കിംഗ്",        Icon: MapPin },
    { id: "log",           label: "Operational Log",  mlLabel: "ഓപ്പറേഷൻ ലോഗ്",     Icon: FileText },
    { id: "data",          label: "Data & Operations",mlLabel: "ഡേറ്റ & ഓപ്പറേഷൻ",  Icon: Database },
  ],
  "control-operator": [
    { id: "home",          label: "Live Control",     mlLabel: "ലൈവ് കൺട്രോൾ",       Icon: Radio },
    { id: "fleet",         label: "Fleet Dashboard",  mlLabel: "ഫ്ലീറ്റ് ഡാഷ്ബോർഡ്",  Icon: Train },
    { id: "scheduling",    label: "AI Scheduling",    mlLabel: "AI ഷെഡ്യൂളിംഗ്",     Icon: Cpu },
    { id: "finalschedule", label: "Final Schedule",   mlLabel: "അന്തിമ ഷെഡ്യൂൾ",     Icon: Calendar },
    { id: "log",           label: "Operational Log",  mlLabel: "ഓപ്പറേഷൻ ലോഗ്",     Icon: FileText },
    { id: "data",          label: "Data & Operations",mlLabel: "ഡേറ്റ & ഓപ്പറേഷൻ",  Icon: Database },
  ],
  "maintenance-lead": [
    { id: "home",          label: "Maintenance Hub",  mlLabel: "മെയിൻ്റനൻസ് ഹബ്",    Icon: Wrench },
    { id: "fleet",         label: "Fleet Dashboard",  mlLabel: "ഫ്ലീറ്റ് ഡാഷ്ബോർഡ്",  Icon: Train },
    { id: "defects",       label: "Defect Register",  mlLabel: "ഡിഫക്ട് രജിസ്‌റ്റർ",  Icon: AlertTriangle },
    { id: "parking",       label: "Parking & IBL",    mlLabel: "പാർക്കിംഗ് & IBL",    Icon: MapPin },
    { id: "log",           label: "Maintenance Log",  mlLabel: "മെയിൻ്റനൻസ് ലോഗ്",   Icon: FileText },
    { id: "data",          label: "Data & Operations",mlLabel: "ഡേറ്റ & ഓപ്പറേഷൻ",  Icon: Database },
  ],
  "safety-officer": [
    { id: "home",          label: "Safety Command",    mlLabel: "സേഫ്റ്റി കമാൻഡ്",    Icon: Shield },
    { id: "fleet",         label: "Fleet Dashboard",   mlLabel: "ഫ്ലീറ്റ് ഡാഷ്ബോർഡ്", Icon: Train },
    { id: "incidents",     label: "Incidents & Alerts",mlLabel: "ഇൻസിഡൻ്റ്സ്",       Icon: AlertCircle },
    { id: "compliance",    label: "Compliance",        mlLabel: "കംപ്ലയൻസ്",         Icon: CheckSquare },
    { id: "log",           label: "Safety Log",        mlLabel: "സേഫ്റ്റി ലോഗ്",     Icon: FileText },
    { id: "data",          label: "Data & Operations", mlLabel: "ഡേറ്റ & ഓപ്പറേഷൻ", Icon: Database },
  ],
  "system-admin": [
    { id: "home",        label: "Admin Overview",       mlLabel: "അഡ്മിൻ ഓവർവ്യൂ",        Icon: LayoutDashboard },
    { id: "employees",   label: "Employee Management",  mlLabel: "ജീവനക്കാർ മാനേജ്",       Icon: Users },
    { id: "import",      label: "Bulk Import",          mlLabel: "ബൾക്ക് ഇംപോർട്ട്",       Icon: Upload },
    { id: "assets",      label: "Asset Master",         mlLabel: "അസറ്റ് മാസ്റ്റർ",         Icon: HardDrive },
    { id: "settings",    label: "System Settings",      mlLabel: "സിസ്റ്റം സെറ്റിംഗ്",      Icon: Settings },
    { id: "auditlog",    label: "Audit Log",            mlLabel: "ഓഡിറ്റ് ലോഗ്",            Icon: FileText },
    { id: "permissions", label: "Access & Permissions", mlLabel: "ആക്‌സസ് & പെർമിഷൻ",      Icon: Lock },
  ],
};

export const ROLE_META: Record<Role, { label: string; mlLabel: string; color: string; bg: string; border: string; Icon: React.ElementType }> = {
  "station-master":   { label: "Station Master",      mlLabel: "സ്റ്റേഷൻ മാസ്റ്റർ",    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/30",   Icon: LayoutDashboard },
  "control-operator": { label: "Control Operator",    mlLabel: "കൺട്രോൾ ഓപ്പറേറ്റർ", color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/30",   Icon: Radio },
  "maintenance-lead": { label: "Maintenance Lead",    mlLabel: "മെയിൻ്റനൻസ് ലീഡ്",   color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/30",  Icon: Wrench },
  "safety-officer":   { label: "Safety Officer",      mlLabel: "സേഫ്റ്റി ഓഫീസർ",     color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/30",Icon: Shield },
  "system-admin":     { label: "System Administrator",mlLabel: "സിസ്റ്റം അഡ്മിൻ",     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/30", Icon: Settings },
};

// ─── Utility Components ─────────────────────────────────────────────────────
export const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  "in-service":       { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "service":          { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "standby":          { pill: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25",    dot: "bg-indigo-400" },
  "maintenance":      { pill: "bg-amber-500/10 text-amber-400 border-amber-500/25",       dot: "bg-amber-400" },
  "cleaning":         { pill: "bg-purple-500/10 text-purple-400 border-purple-500/25",    dot: "bg-purple-400" },
  "defective":        { pill: "bg-red-500/10 text-red-400 border-red-500/25",             dot: "bg-red-400" },
  "departed":         { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "stabled":          { pill: "bg-slate-600/20 text-slate-400 border-slate-600/25",       dot: "bg-slate-400" },
  "empty":            { pill: "bg-slate-700/10 text-slate-500 border-slate-700/20",       dot: "bg-slate-600" },
  "open":             { pill: "bg-red-500/10 text-red-400 border-red-500/25",             dot: "bg-red-400" },
  "in-progress":      { pill: "bg-amber-500/10 text-amber-400 border-amber-500/25",       dot: "bg-amber-400" },
  "closed":           { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "investigating":    { pill: "bg-amber-500/10 text-amber-400 border-amber-500/25",       dot: "bg-amber-400" },
  "pass":             { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "fail":             { pill: "bg-red-500/10 text-red-400 border-red-500/25",             dot: "bg-red-400" },
  "pending":          { pill: "bg-slate-500/10 text-slate-400 border-slate-500/25",       dot: "bg-slate-400" },
  "approved":         { pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  "blocked":          { pill: "bg-red-500/10 text-red-400 border-red-500/25",             dot: "bg-red-400" },
  "scheduled":        { pill: "bg-blue-500/10 text-blue-400 border-blue-500/25",          dot: "bg-blue-400" },
  "pending-approval": { pill: "bg-amber-500/10 text-amber-400 border-amber-500/25",       dot: "bg-amber-400" },
};

export const STATUS_LABELS: Record<string, { en: string; ml: string }> = {
  "in-service": { en: "In Service", ml: "സേവനത്തിൽ" },
  "service": { en: "In Service", ml: "സേവനത്തിൽ" },
  "standby": { en: "Standby", ml: "സ്റ്റാൻഡ്ബൈ" },
  "maintenance": { en: "Maintenance", ml: "അറ്റകുറ്റ" },
  "cleaning": { en: "Cleaning", ml: "ക്ലീൻ" },
  "defective": { en: "Defective", ml: "തകരാർ" },
  "departed": { en: "Departed", ml: "പോയി" },
  "stabled": { en: "Stabled", ml: "ഒഴിഞ്ഞ" },
  "empty": { en: "Empty", ml: "ഒഴിഞ്ഞ" },
  "open": { en: "Open", ml: "തുറന്ന" },
  "in-progress": { en: "In Progress", ml: "പ്രോസസ്" },
  "closed": { en: "Closed", ml: "ക്ലോസ്ഡ്" },
  "investigating": { en: "Investigating", ml: "അന്വേഷണം" },
  "pass": { en: "Pass", ml: "പാസ്" },
  "fail": { en: "Fail", ml: "ഫെയ്ൽ" },
  "pending": { en: "Pending", ml: "കാത്ത്" },
  "approved": { en: "Approved", ml: "അംഗീകരിച്ചു" },
  "blocked": { en: "Blocked", ml: "ബ്ലോക്ക്" },
  "scheduled": { en: "Scheduled", ml: "ഷെഡ്യൂൾ" },
  "pending-approval": { en: "Awaiting Approval", ml: "അനുമതി കാത്ത്" },
};


export const roles = [
  { id: "station-master", label: "Station Master", mlLabel: "സ്റ്റേഷൻ മാസ്റ്റർ", desc: "Oversees station operations & scheduling", mlDesc: "സ്റ്റേഷൻ പ്രവർത്തനങ്ങൾ & ഷെഡ്യൂൾ", Icon: LayoutDashboard, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  { id: "control-operator", label: "Control Operator", mlLabel: "കൺട്രോൾ ഓപ്പറേറ്റർ", desc: "Monitors live train movements & headway", mlDesc: "തത്സമയ ട്രെയിൻ ട്രാക്കിംഗ്", Icon: Radio, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30" },
  { id: "maintenance-lead", label: "Maintenance Lead", mlLabel: "മെയിൻ്റനൻസ് ലീഡ്", desc: "Manages fleet repairs & parking slots", mlDesc: "അറ്റകുറ്റപ്പണികളും പാർക്കിംഗും", Icon: Wrench, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  { id: "safety-officer", label: "Safety Officer", mlLabel: "സേഫ്റ്റി ഓഫീസർ", desc: "Tracks incidents & compliance checks", mlDesc: "ഇൻസിഡൻ്റ്സ് & കംപ്ലയൻസ്", Icon: Shield, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" },
  { id: "system-admin", label: "System Admin", mlLabel: "സിസ്റ്റം അഡ്മിൻ", desc: "Manages employees, data imports & settings", mlDesc: "മാസ്റ്റർ ഡേറ്റ & ജീവനക്കാർ", Icon: Settings, color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/30" }
] as const;
