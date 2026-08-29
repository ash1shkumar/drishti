"use client";

import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import { ROLE_NAV, T } from "@/lib/constants";
import { useLang } from "@/lib/lang-context";
import { Role } from "@/lib/types";

export function Header({ role, setSidebarOpen }: { role: Role; setSidebarOpen: (o: boolean) => void }) {
  const { lang } = useLang();
  const pathname = usePathname();
  const nav = ROLE_NAV[role] || [];
  
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });

  // Try to find the title based on the pathname
  const roleRoutes: Record<string, string> = {
    "system-admin": "/admin",
    "station-master": "/station-master",
    "control-operator": "/control-operator",
    "maintenance-lead": "/maintenance",
    "safety-officer": "/safety"
  };
  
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

  const rolePrefix = roleRoutes[role as string] || "";
  const currentSuffix = pathname.replace(rolePrefix, "");
  
  // Find which nav item corresponds to this suffix
  const activeNavItem = nav.find(n => pageMap[n.id] === currentSuffix);
  const title = activeNavItem ? (lang === "ml" ? activeNavItem.mlLabel : activeNavItem.label) : "";

  return (
    <header className="shrink-0 flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "rgba(37,99,235,0.12)", background: "rgba(8,15,30,0.9)" }}>
      <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground hover:text-card-foreground">
        <Menu className="w-5 h-5" />
      </button>
      <div className="flex-1 min-w-0">
        <h2 className="text-sm font-semibold text-card-foreground truncate" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>
          {title}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-muted-foreground hidden sm:flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {lang === "ml" ? T.ml.lastUpdated : T.en.lastUpdated}
        </span>
        <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20">{timeStr}</span>
        <button className="relative text-muted-foreground hover:text-card-foreground transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 border border-background" />
        </button>
      </div>
    </header>
  );
}
