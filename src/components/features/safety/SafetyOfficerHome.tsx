"use client";

import { useLang } from "@/lib/lang-context";
import { Shield, AlertCircle, AlertTriangle, CheckSquare, Gauge, ClipboardList } from "lucide-react";
import React, { useState, useEffect } from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import { KpiCard, SectionHead, Pill, SevBadge } from "@/components/ui/SharedUI";

export function SafetyOfficerHome({ fitness }: { fitness: any[] }) {
  const { lang } = useLang();
  
  const validFitness = fitness.filter(f => f.overall_status === 'valid').length;
  const expiringFitness = fitness.filter(f => f.overall_status === 'expiring').length;
  const expiredFitness = fitness.filter(f => f.overall_status === 'expired').length;
  
  const kpis = [
    { label: lang === "en" ? "Total Certificates" : "ആകെ", value: fitness.length, unit: "", sub: lang === "en" ? "All trains" : "എല്ലാം",       icon: Shield,       accent: "bg-blue-500/15 text-blue-400" },
    { label: lang === "en" ? "Valid" : "സാധുവായ",   value: validFitness,    unit: "",      sub: lang === "en" ? "Cleared for ops" : "ക്ലിയർ",              icon: CheckSquare,  accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "Expiring Soon" : "കാലാവധി",        value: expiringFitness,    unit: "",      sub: lang === "en" ? "Within 30 days" : "30 ദിവസം",                  icon: AlertTriangle,accent: "bg-amber-500/15 text-amber-400" },
    { label: lang === "en" ? "Expired" : "കാലഹരണപ്പെട്ടു",    value: expiredFitness, unit: "",     sub: lang === "en" ? "Immediate action" : "ശ്രദ്ധിക്കുക",         icon: AlertCircle,  accent: "bg-red-500/15 text-red-400" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-3 bg-card border border-border rounded-xl p-4">
          <SectionHead title={lang === "en" ? "Fitness Certificates" : "ഫിറ്റ്നസ് സർട്ടിഫിക്കറ്റ്"}
            sub={lang === "en" ? "Safety and operational clearances" : "ക്ലിയറൻസ്"}
          />
          
          {fitness.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
              <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">No fitness certificates</p>
              <p className="text-xs opacity-70">Data will appear here once uploaded</p>
            </div>
          ) : (
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    {["Train ID", "Rolling Stock", "Signalling", "Telecom", "Inspection Date", "Status"].map(h => (
                      <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fitness.map((f, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="py-2.5 pr-3 text-card-foreground font-mono">{f.train_id}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{f.rolling_stock_valid_until || 'N/A'}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{f.signalling_valid_until || 'N/A'}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{f.telecom_valid_until || 'N/A'}</td>
                      <td className="py-2.5 pr-3 font-mono text-muted-foreground">{f.inspection_date || 'N/A'}</td>
                      <td className="py-2.5"><Pill status={f.overall_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
