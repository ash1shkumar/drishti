"use client";

import React from "react";
import { useLang } from "@/lib/lang-context";
import { Users, Activity, Upload, AlertTriangle, Server, Lock, Eye, UserPlus, Database, RefreshCw } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import { KpiCard, SectionHead, ChartTooltip } from "@/components/ui/SharedUI";
import { useState } from "react";

export function AdminOverviewPage({ employees, branding }: { employees: any[], branding: any[] }) {
  const { lang } = useLang();
  
  const activeCount = employees.filter(e => e.status === "active").length;
  const activeBranding = branding?.filter(b => b.status === "active").length || 0;
  const totalRevenue = branding?.reduce((acc, b) => acc + (b.revenue_inr || 0), 0) || 0;
  const uniqueRoles = new Set(employees.map(e => e.role)).size;
  
  const kpis = [
    { label: lang === "en" ? "Total Employees" : "ആകെ ജീവനക്കാർ", value: employees.length, sub: lang === "en" ? `${activeCount} active` : `${activeCount} ആക്ടീവ്`, icon: Users,        accent: "bg-violet-500/15 text-violet-400" },
    { label: lang === "en" ? "Active Contracts" : "കരാറുകൾ",  value: activeBranding,               sub: lang === "en" ? "Active wraps" : "ആക്ടീവ്", icon: Activity,     accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "Total Revenue" : "വരുമാനം", value: `₹${(totalRevenue / 100000).toFixed(1)}L`,               sub: lang === "en" ? "From branding" : "വരുമാനം", icon: Upload,    accent: "bg-blue-500/15 text-blue-400" },
    { label: lang === "en" ? "System Status" : "സിസ്റ്റം",         value: lang === "en" ? "OK" : "ഓകേ", sub: lang === "en" ? "All services nominal" : "സേവനങ്ങൾ",     icon: Server,       accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "Active Roles" : "ആക്ടീവ് റോൾ",       value: uniqueRoles,               sub: lang === "en" ? "Configured roles" : "റോൾ",  icon: Lock,         accent: "bg-violet-500/15 text-violet-400" },
  ];

  const moduleColors: Record<string, string> = {
    Auth: "text-blue-400", Employees: "text-violet-400", Import: "text-cyan-400",
    Settings: "text-amber-400", Operations: "text-emerald-400", System: "text-slate-400",
  };

  const roleDist = [
    { name: lang === "en" ? "Station Master" : "SM",    value: employees.filter(e => e.role === "station-master").length,   color: "#3B82F6" },
    { name: lang === "en" ? "Control Operator" : "CO",  value: employees.filter(e => e.role === "control-operator").length, color: "#06B6D4" },
    { name: lang === "en" ? "Maintenance Lead" : "ML",  value: employees.filter(e => e.role === "maintenance-lead").length, color: "#F59E0B" },
    { name: lang === "en" ? "Safety Officer" : "SO",    value: employees.filter(e => e.role === "safety-officer").length,   color: "#10B981" },
  ];

  const auditLogEntries: any[] = [];


  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Branding Contracts */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
          <SectionHead title={lang === "en" ? "Branding Contracts" : "പരസ്യ കരാറുകൾ"}
            sub={lang === "en" ? "External wrap and branding data" : "പരസ്യ ഡാറ്റ"}
          />
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {["Train ID", "Advertiser", "Wrap Type", "Contract End", "Revenue (INR)", "Status"].map(h => (
                    <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(!branding || branding.length === 0) ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10">No branding data uploaded yet.</td>
                  </tr>
                ) : (
                  branding.map((b, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="py-2.5 pr-3 font-mono text-primary">{b.train_id}</td>
                      <td className="py-2.5 pr-3 text-card-foreground font-medium">{b.advertiser}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{b.wrap_type}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{b.sla_deadline}</td>
                      <td className="py-2.5 pr-3 font-mono text-emerald-400">₹{b.revenue_inr?.toLocaleString('en-IN') || 0}</td>
                      <td className="py-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-mono ${b.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-muted text-muted-foreground border border-border'}`}>{b.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          {/* Employee by role pie */}
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "Staff by Role" : "ജീവനക്കാർ · റോൾ"} />
            <div className="flex justify-center">
              <PieChart width={180} height={130}>
                <Pie data={roleDist} cx={90} cy={65} innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                  {roleDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </div>
            <div className="space-y-1.5">
              {roleDist.map((r, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                    <span className="text-muted-foreground">{r.name}</span>
                  </div>
                  <span className="font-mono text-card-foreground">{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "Quick Actions" : "ദ്രുത ക്രിയകൾ"} />
            <div className="space-y-2 mt-2">

              {[
                { label: lang === "en" ? "Add Employee" : "ജീവനക്കാരൻ ചേർക്കുക", icon: UserPlus, color: "text-violet-400" },
                { label: lang === "en" ? "Import Data" : "ഡേറ്റ ഇംപോർട്ട്", icon: Upload, color: "text-blue-400" },
              ].map((a, i) => (
                <button key={i} className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border border-border bg-muted/20 hover:bg-muted/50 hover:border-border transition-all">
                  <a.icon className={`w-4 h-4 ${a.color}`} />
                  <span className="text-xs font-semibold text-card-foreground">{a.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
