"use client";

import React from "react";
import { useLang } from "@/lib/lang-context";
import { Train, CheckCircle2, Wrench, AlertTriangle, Wind, ClipboardList } from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { KpiCard, SectionHead, Pill, SevBadge, ChartTooltip } from "@/components/ui/SharedUI";

export function MaintenanceLeadHome({ jobCards, stabling, finalSchedule, mileage }: { jobCards: any[], stabling: any[], finalSchedule: any[], mileage: any[] }) {
  const { lang } = useLang();
  
  const openJobs = jobCards.filter(j => j.status !== "closed");
  const criticalJobs = openJobs.filter(j => j.priority === "high" || j.priority === "critical");
  const stabled = stabling.filter(s => s.status === "occupied" && s.train_id);
  const clearedForOps = finalSchedule.filter(f => f.final_decision === "SERVICE");

  const issueCounts: Record<string, number> = {};
  openJobs.forEach(jc => {
    const issue = jc.issue || "General";
    issueCounts[issue] = (issueCounts[issue] || 0) + 1;
  });
  const maintByType = Object.entries(issueCounts).map(([t, n]) => ({ t, n }));
  if (maintByType.length === 0) maintByType.push({ t: "No active jobs", n: 0 });

  const kpis = [
    { label: lang === "en" ? "Open Jobs" : "ഓപ്പൻ ഡിഫക്ട്", value: openJobs.length, unit: "", sub: lang === "en" ? "Active work orders" : "ആക്റ്റീവ്", icon: ClipboardList, accent: "bg-blue-500/15 text-blue-400" },
    { label: lang === "en" ? "Critical" : "ക്രിട്ടിക്കൽ", value: criticalJobs.length, unit: "", sub: lang === "en" ? "High priority" : "ഹൈ", icon: AlertTriangle, accent: "bg-red-500/15 text-red-400" },
    { label: lang === "en" ? "Stabled Trains" : "സ്റ്റേബിൾ", value: stabled.length, unit: "", sub: lang === "en" ? "Currently in depot" : "ഡിപ്പോ", icon: Train, accent: "bg-purple-500/15 text-purple-400" },
    { label: lang === "en" ? "Cleared for Ops" : "ലഭ്യം", value: clearedForOps.length, unit: "", sub: lang === "en" ? "Final schedule" : "ഷെഡ്യൂൾ", icon: CheckCircle2, accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "Mileage Records" : "മൈലേജ്", value: mileage.length, unit: "", sub: lang === "en" ? "Wear data logged" : "ഡാറ്റ", icon: Wind, accent: "bg-cyan-500/15 text-cyan-400" },
    { label: lang === "en" ? "Total Jobs" : "ആകെ", value: jobCards.length, unit: "", sub: lang === "en" ? "All time" : "എല്ലാം", icon: Wrench, accent: "bg-amber-500/15 text-amber-400" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Active Defects */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
          <SectionHead title={lang === "en" ? "Open Defects" : "ഓപ്പൻ ഡിഫക്ട്"}
            sub={lang === "en" ? "Live defect register — critical first" : "ലൈവ് ഡിഫക്ട് രജിസ്‌റ്റർ"}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {[lang === "en" ? "ID" : "ID", lang === "en" ? "Trainset" : "ട്രെയിൻ", lang === "en" ? "Component" : "ഭാഗം", lang === "en" ? "Severity" : "ഗൗരവം", lang === "en" ? "Reported" : "സമയം", lang === "en" ? "Status" : "സ്ഥിതി"].map(h => (
                    <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {openJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground text-sm border-dashed border-border border rounded-lg bg-muted/10">No active job cards</td>
                  </tr>
                ) : openJobs.map((d) => (
                  <tr key={d.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 pr-3 font-mono text-red-400 text-[11px]">{d.job_card_id}</td>
                    <td className="py-2.5 pr-3 font-mono text-primary">{d.train_id}</td>
                    <td className="py-2.5 pr-3 text-card-foreground max-w-[120px] truncate">{d.issue}</td>
                    <td className="py-2.5 pr-3"><SevBadge sev={d.priority === 'high' ? 'critical' : d.priority} /></td>
                    <td className="py-2.5 pr-3 font-mono text-muted-foreground">{d.due_date || 'N/A'}</td>
                    <td className="py-2.5"><Pill status={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Maintenance Queue + IBL */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "Maintenance Bays" : "MBY സ്ഥിതി"} />
            <div className="space-y-2">
              {stabling.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground border border-dashed rounded-lg bg-muted/10">No depot data uploaded</div>
              ) : stabling.map((slot) => (
                <div key={slot.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 border border-border">
                  <span className="text-xs font-mono text-muted-foreground w-14 shrink-0">{slot.bay_id}</span>
                  <div className="flex-1">
                    <p className="text-xs font-mono text-primary">{slot.train_id || "Empty"}</p>
                  </div>
                  <Pill status={slot.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <SectionHead title={lang === "en" ? "Maint. by Type" : "അറ്റകുറ്റ തരം"} />
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={maintByType} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(37,99,235,0.1)" />
                <XAxis dataKey="t" tick={{ fill: "#64748B", fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748B", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="n" name="Count" fill="#F59E0B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
