"use client";

import { useLang } from "@/lib/lang-context";
import { Train, Zap, Timer, AlertCircle, Activity, Layers, CheckCircle2 } from "lucide-react";
import React from "react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { KpiCard, SectionHead, TrackLine, Pill, SevBadge, ChartTooltip } from "@/components/ui/SharedUI";

export function ControlOperatorHome({ movements, fitness }: { movements: any[], fitness: any[] }) {
  const { lang } = useLang();
  
  const activeTrains = movements || [];
  const onTimeCount = movements?.filter(m => (m.delay_mins || 0) === 0).length || 0;
  const totalMovements = movements?.length || 1; // avoid div by 0
  const onTimePercent = movements?.length > 0 ? Math.round((onTimeCount / totalMovements) * 100) : 0;
  
  const avgHeadway = movements?.filter(m => m.headway_mins > 0).reduce((acc, m) => acc + m.headway_mins, 0) / (movements?.filter(m => m.headway_mins > 0).length || 1);
  const headwayValue = movements?.length > 0 ? Math.round(avgHeadway) : 0;

  const activeAlerts = movements?.filter(m => m.delay_mins > 0 || m.service_status !== 'active').length || 0;
  
  const delayedTrains = movements?.filter(m => m.delay_mins > 0).length || 0;
  
  const kpis = [
    { label: lang === "en" ? "Active Trains" : "ആക്ടീവ്",    value: activeTrains.length,    unit: "",    sub: lang === "en" ? "On Blue Line" : "ബ്ലൂ ലൈൻ", icon: Train,        accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "On-Time %" : "ഓൺ-ടൈം",        value: onTimePercent, unit: "%",   sub: lang === "en" ? "Service adherence" : "സേവനം", icon: Zap, accent: "bg-blue-500/15 text-blue-400" },
    { label: lang === "en" ? "Headway Now" : "ഹെഡ്‌വേ",       value: headwayValue,    unit: "min", sub: lang === "en" ? "Current interval" : "ഇന്റർവൽ",icon: Timer,        accent: "bg-cyan-500/15 text-cyan-400" },
    { label: lang === "en" ? "Active Alerts" : "അലേർട്ട്",   value: activeAlerts,    unit: "",    sub: lang === "en" ? "Require action" : "ആക്ഷൻ",    icon: AlertCircle,  accent: "bg-red-500/15 text-red-400" },
    { label: lang === "en" ? "Delayed Trains" : "വൈകിയവ",        value: delayedTrains,   unit: "",    sub: lang === "en" ? "Currently delayed" : "വൈകി",    icon: Activity,     accent: "bg-purple-500/15 text-purple-400" },
    { label: lang === "en" ? "Valid Fitness" : "ഫിറ്റ്നസ്",      value: fitness.filter(f => f.overall_status === 'valid').length,    unit: "",    sub: lang === "en" ? "Certified for ops" : "ഓപ്സ്",  icon: Layers,       accent: "bg-indigo-500/15 text-indigo-400" },
  ];

  const alerts = movements?.filter(m => m.delay_mins > 0 || m.service_status !== 'active').map(m => ({
    sev: m.delay_mins > 10 ? "high" : "medium",
    time: "Now",
    msg: `Train ${m.train_id} at ${m.current_station} is ${m.delay_mins > 0 ? `delayed by ${m.delay_mins} mins` : 'not active'}`
  })) || [];

  const headwayData = movements?.map(m => ({ t: m.train_id, hw: m.headway_mins })).filter(m => m.hw > 0) || [];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live Train Grid */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
          <SectionHead title={lang === "en" ? "Live Train Movements" : "ലൈവ് ട്രെയിൻ നീക്കം"}
            sub={lang === "en" ? "Blue Line — real-time positions" : "ബ്ലൂ ലൈൻ · ലൈവ്"}
            right={<span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />LIVE</span>}
          />
          <div className="mb-4 pb-4 border-b border-border">
            <TrackLine pos={4} />
          </div>
          
          {activeTrains.length === 0 ? (
            <div className="py-8 text-center bg-muted/20 border border-dashed border-border rounded-lg">
              <Train className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium text-muted-foreground">No active trains at the moment</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Upload Live Train Movement data to populate</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeTrains.map((ts) => (
                <div key={ts.train_id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border hover:border-primary/30 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Train className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-primary">{ts.train_id}</span>
                      <span className="text-xs text-card-foreground">{ts.route || "Unknown Route"}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{ts.current_station || "Unknown"} · Delay: {ts.delay_mins || 0}m</p>
                  </div>
                  <Pill status={ts.service_status?.toLowerCase() || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Alert Feed */}
        <div className="bg-card border border-border rounded-xl p-4">
          <SectionHead title={lang === "en" ? "Active Alerts" : "അക്ടീവ് അലേർട്ട്"} sub={lang === "en" ? "Requires attention" : "ശ്രദ്ധ ആവശ്യം"} />
          
          {alerts.length === 0 ? (
            <div className="py-6 text-center text-muted-foreground text-sm border border-dashed border-border rounded-lg bg-muted/10 mt-2">
              <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-500/50" />
              <p>No active alerts</p>
            </div>
          ) : (
            <div className="space-y-2.5 mt-2">
              {alerts.map((a, i) => (
                <div key={i} className={`p-3 rounded-lg border ${a.sev === "high" ? "bg-red-500/5 border-red-500/20" : a.sev === "medium" ? "bg-amber-500/5 border-amber-500/20" : "bg-border/30 border-border"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <SevBadge sev={a.sev} />
                    <span className="text-[10px] font-mono text-muted-foreground ml-auto">{a.time}</span>
                  </div>
                  <p className="text-xs text-card-foreground leading-relaxed">{a.msg}</p>
                </div>
              ))}
            </div>
          )}

          {/* Headway chart */}
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest mb-2">{lang === "en" ? "Headway (min) — Today" : "ഹെഡ്‌വേ (മി.) — ഇന്ന്"}</p>
            {headwayData.length === 0 ? (
              <div className="h-20 flex items-center justify-center text-xs text-muted-foreground italic border border-dashed border-border rounded-lg bg-muted/10">
                Data unavailable
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={80}>
                <AreaChart data={headwayData} margin={{ top: 2, right: 0, left: -30, bottom: 0 }}>
                  <XAxis dataKey="t" tick={{ fill: "#64748B", fontSize: 8 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="hw" name="Headway (min)" stroke="#06B6D4" strokeWidth={1.5} fill="#06B6D4" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
