"use client";

import { useLang } from "@/lib/lang-context";
import React from "react";
import { Train, Zap, CheckCircle2, Wrench, Activity, Timer, Filter } from "lucide-react";
import { AreaChart, Area, CartesianGrid, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { KpiCard, SectionHead, Pill, ChartTooltip } from "@/components/ui/SharedUI";

export function StationMasterHome({ stations }: { stations: any[] }) {
  const { lang } = useLang();
  
  const activeStations = stations?.filter(s => s.status === 'active' || s.status === 'ACTIVE')?.length || 0;
  const delayedStations = stations?.filter(s => (s.delays_mins || 0) > 0)?.length || 0;
  const totalDelayMins = stations?.reduce((acc, s) => acc + (s.delays_mins || 0), 0) || 0;

  const kpis = [
    { label: lang === "en" ? "Total Stations" : "സ്റ്റേഷനുകൾ",            value: stations?.length || 0, unit: "",sub: lang === "en" ? "System wide" : "ആക്ടീവ്",           icon: Activity,     accent: "bg-blue-500/15 text-blue-400" },
    { label: lang === "en" ? "Active" : "സേവനത്തിൽ",           value: activeStations,  unit: "",      sub: lang === "en" ? "Currently active" : "ആക്ടീവ്",    icon: Zap,          accent: "bg-emerald-500/15 text-emerald-400" },
    { label: lang === "en" ? "Delayed Stations" : "നടപ്പിലുണ്ട്",         value: delayedStations,  unit: "",      sub: lang === "en" ? "Reporting delays" : "അറ്റകുറ്റം",   icon: Wrench,       accent: "bg-amber-500/15 text-amber-400" },
    { label: lang === "en" ? "Total Delay Time" : "ആകെ ഡിലേ",                 value: totalDelayMins,  unit: "min",  sub: lang === "en" ? "Cumulative" : "ഡിലേ",         icon: Timer,        accent: "bg-purple-500/15 text-purple-400" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>



      {/* Station Operations */}
      <div className="bg-card border border-border rounded-xl p-4">
        <SectionHead title={lang === "en" ? "Live Station Operations" : "സ്റ്റേഷൻ ഓപ്പറേഷൻസ്"} sub={lang === "en" ? "Live status and delays" : "തത്സമയ സ്റ്റാറ്റസ്"} />
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Station ID", lang === "en" ? "Station Name" : "പേര്", lang === "en" ? "Platform" : "പ്ലാറ്റ്ഫോം", lang === "en" ? "Status" : "സ്ഥിതി", lang === "en" ? "Delay (min)" : "ഡിലേ"].map(h => (
                  <th key={h} className="text-left py-2 pr-3 text-muted-foreground font-mono uppercase tracking-widest text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stations?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center">
                    <div className="flex flex-col items-center text-muted-foreground">
                      <Activity className="w-6 h-6 mb-2 opacity-50" />
                      <p className="text-sm font-medium">No station data available</p>
                    </div>
                  </td>
                </tr>
              ) : (
                stations?.map((st) => (
                  <tr key={st.station_id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 pr-3 font-mono text-primary">{st.station_id}</td>
                    <td className="py-2.5 pr-3 text-card-foreground font-medium">{st.station_name}</td>
                    <td className="py-2.5 pr-3 font-mono text-muted-foreground">{st.platform}</td>
                    <td className="py-2.5 pr-3"><Pill status={st.status} /></td>
                    <td className="py-2.5 pr-3 font-mono text-orange-400">{st.delays_mins > 0 ? `+${st.delays_mins}m` : "On Time"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
