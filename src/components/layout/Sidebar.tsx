"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Train, ChevronRight, LogOut, Menu } from "lucide-react";
import { ROLE_NAV, ROLE_META } from "@/lib/constants";
import { useLang } from "@/lib/lang-context";
import { Role } from "@/lib/types";
import { LangToggle } from "../ui/SharedUI";
import { logout } from "@/app/actions";

export function Sidebar({ role, empId, sidebarOpen, setSidebarOpen }: { role: Role; empId: string; sidebarOpen: boolean; setSidebarOpen: (o: boolean) => void }) {
  const { lang } = useLang();
  const nav = ROLE_NAV[role] || [];
  const meta = ROLE_META[role];
  const pathname = usePathname();

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:relative z-30 flex flex-col h-full w-56 transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{ background: "#080f1e", borderRight: "1px solid rgba(37,99,235,0.15)" }}>
        {/* Logo */}
        <div className="px-4 py-5 border-b" style={{ borderColor: "rgba(37,99,235,0.12)" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Train className="w-4 h-4 text-primary" />
            </div>
            <div>
              <span className="text-sm font-bold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.1em" }}>
                {lang === "ml" ? "ദൃഷ്ടി" : "DRISHTI"}
              </span>
              <p className="text-[10px] text-muted-foreground font-mono">KMRL Ops</p>
            </div>
          </div>
        </div>

        {/* Role badge */}
        {meta && (
          <div className={`mx-3 mt-3 mb-2 px-3 py-2 rounded-lg border ${meta.bg} ${meta.border}`}>
            <div className="flex items-center gap-2">
              <meta.Icon className={`w-3.5 h-3.5 ${meta.color}`} />
              <span className={`text-xs font-semibold ${meta.color}`} style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                {lang === "ml" ? meta.mlLabel : meta.label}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{empId}</p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
          {nav.map((item) => {
            // Reconstruct standard routes based on role and item.id
            const roleRoutes: Record<string, string> = {
              "system-admin": "/admin",
              "station-master": "/station-master",
              "control-operator": "/control-operator",
              "maintenance-lead": "/maintenance",
              "safety-officer": "/safety"
            };
            
            // Map the old page IDs to actual Next.js route suffixes
            const pageMap: Record<string, string> = {
              "home": "",
              "fleet": "/fleet",
              "scheduling": "/scheduling",
              "finalschedule": "/final-schedule",
              "parking": "/parking",
              "log": "/log",
              "data": "/data",
              "defects": "/defects",
              "incidents": "/incidents",
              "compliance": "/compliance",
              "employees": "/employees",
              "import": "/import",
              "assets": "/assets",
              "settings": "/settings",
              "auditlog": "/audit-log",
              "permissions": "/permissions"
            };
            
            const href = `${roleRoutes[role as string]}${pageMap[item.id]}`;
            const active = pathname === href;

            return (
              <Link key={item.id} href={href} onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-mono transition-all text-left ${active ? "bg-primary/15 text-primary border border-primary/25" : "text-muted-foreground hover:text-card-foreground hover:bg-muted/40"}`}>
                <item.Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === "ml" ? item.mlLabel : item.label}</span>
                {active && <ChevronRight className="w-3 h-3 ml-auto opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t" style={{ borderColor: "rgba(37,99,235,0.12)" }}>
          <LangToggle />
          <form action={logout}>
            <button type="submit"
              className="w-full mt-2 flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-mono text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
              <LogOut className="w-3.5 h-3.5" />
              {lang === "ml" ? "ലോഗൗട്ട്" : "Logout"}
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
