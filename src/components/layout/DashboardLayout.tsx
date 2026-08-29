"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Role } from "@/lib/types";

export function DashboardLayout({
  role,
  empId,
  children
}: {
  role: Role;
  empId: string;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#050c1a" }}>
      <Sidebar role={role} empId={empId} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header role={role} setSidebarOpen={setSidebarOpen} />
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 relative">
          {children}
        </div>
      </div>
    </div>
  );
}
