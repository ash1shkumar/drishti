"use client";

import { useState, useTransition } from "react";
import { Train, ArrowRight, Settings, LayoutDashboard, Radio, Wrench, Shield, CheckCircle2 } from "lucide-react";
import { T, roles } from "@/lib/constants";
import { useLang } from "@/lib/lang-context";
import { LangToggle, Footer } from "../ui/SharedUI";
import { Role } from "@/lib/types";
import { login } from "@/app/actions";
import { useRouter } from "next/navigation";

export function LoginPage() {
  const { lang } = useLang();
  const t = T[lang];
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [role, setRole] = useState<Role | null>(null);
  const [empId, setEmpId] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (role && empId && email) {
      setError("");
      startTransition(async () => {
        const formData = new FormData();
        formData.append("email", email);
        formData.append("empId", empId);
        formData.append("role", role);
        
        const result = await login(formData);
        
        if (result?.error) {
          setError(result.error);
        }
        // If successful, the server action handles redirect via revalidatePath/redirect
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#050c1a" }}>
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(37,99,235,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.04) 1px, transparent 1px)",
        backgroundSize: "64px 64px"
      }} />
      <div className="fixed top-[-20%] right-[10%] w-[500px] h-[500px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(6,182,212,0.07), transparent 70%)" }} />

      <header className="relative z-10 border-b border-border/50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Train className="w-4 h-4 text-primary" />
            </div>
            <span className="text-base font-bold text-card-foreground" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.08em" }}>
              {t.appName}
            </span>
          </div>
          <LangToggle />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-card-foreground mb-2" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>{t.loginTitle}</h1>
            <p className="text-sm text-muted-foreground">{t.selectRole}</p>
          </div>

          {/* Role selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
            {roles.map((r) => (
              <button key={r.id} onClick={() => setRole(r.id)}
                className={`text-left p-4 rounded-xl border transition-all ${role === r.id ? `${r.bg} ${r.border} shadow-lg` : "bg-card border-border hover:border-border/80 hover:bg-muted/30"}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${role === r.id ? r.bg : "bg-muted/50"} border ${role === r.id ? r.border : "border-border"}`}>
                    <r.Icon className={`w-4 h-4 ${role === r.id ? r.color : "text-muted-foreground"}`} />
                  </div>
                  <span className={`text-sm font-semibold ${role === r.id ? r.color : "text-card-foreground"}`} style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.02em" }}>
                    {lang === "ml" ? r.mlLabel : r.label}
                  </span>
                  {role === r.id && <CheckCircle2 className={`w-4 h-4 ml-auto ${r.color}`} />}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{lang === "ml" ? r.mlDesc : r.desc}</p>
              </button>
            ))}
          </div>

          {/* Credentials */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1.5">{t.employeeId}</label>
              <input
                value={empId} onChange={e => setEmpId(e.target.value)}
                placeholder="e.g. KMRL-04821"
                className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2.5 text-sm font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/60 focus:bg-primary/5 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1.5">{t.email}</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="name@kmrl.co.in"
                className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2.5 text-sm font-mono text-card-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/60 focus:bg-primary/5 transition-colors"
              />
            </div>
            
            {error && (
              <div className="p-3 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm font-mono text-center">
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={!role || !empId || !email || isPending}
              className="w-full py-3 rounded-lg bg-primary text-white text-sm font-semibold font-mono disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              {isPending ? "Authenticating..." : t.login} {!isPending && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4 font-mono">
            {lang === "en" ? "Authorized personnel only · KMRL Internal Platform" : "അധികൃത ജീവനക്കാർ മാത്രം · KMRL ഇന്റേണൽ"}
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
