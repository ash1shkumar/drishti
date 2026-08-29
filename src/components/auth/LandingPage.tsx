"use client";

import { useLang } from "@/lib/lang-context";
import {
  Train, ArrowRight, ArrowDown, Activity, Cpu, Shield, Wrench,
  Database, Globe, Users, Radio, Zap, MapPin,
} from "lucide-react";
import { T, roles } from "@/lib/constants";
import Link from "next/link";
import { LangToggle, Footer, KpiCard } from "@/components/ui/SharedUI";

const FEATURE_ICONS = [Activity, Cpu, Shield, Wrench, Database, Globe];

const DATA_SOURCES = [
  "Fitness Certificates", "Live Train Control", "Job Cards",
  "Mileage & Wear", "Final Schedule", "Stabling Layout",
  "Branding Data", "Station Ops",
];

export function LandingPage() {
  const { lang } = useLang();
  const t = T[lang];

  const stats = [
    { label: t.statOnTime, value: "94", unit: "%", icon: Zap, accent: "bg-blue-500/15 text-blue-400" },
    { label: t.statStations, value: 25, unit: "", icon: MapPin, accent: "bg-cyan-500/15 text-cyan-400" },
    { label: t.statRoles, value: 5, unit: "", icon: Users, accent: "bg-violet-500/15 text-violet-400" },
    { label: t.statLive, value: "24/7", unit: "", icon: Radio, accent: "bg-emerald-500/15 text-emerald-400" },
  ];

  const features = [
    { title: t.feature1Title, desc: t.feature1Desc },
    { title: t.feature2Title, desc: t.feature2Desc },
    { title: t.feature3Title, desc: t.feature3Desc },
    { title: t.feature4Title, desc: t.feature4Desc },
    { title: t.feature5Title, desc: t.feature5Desc },
    { title: t.feature6Title, desc: t.feature6Desc },
  ];

  const steps = [
    { n: "01", title: t.step1Title, desc: t.step1Desc },
    { n: "02", title: t.step2Title, desc: t.step2Desc },
    { n: "03", title: t.step3Title, desc: t.step3Desc },
    { n: "04", title: t.step4Title, desc: t.step4Desc },
  ];

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: "#050c1a" }}>
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(37,99,235,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.04) 1px, transparent 1px)",
        backgroundSize: "64px 64px"
      }} />
      <div className="absolute top-[-20%] right-[10%] w-[500px] h-[500px] rounded-full pointer-events-none opacity-50 blur-[100px]" style={{ background: "radial-gradient(circle, rgba(37,99,235,0.15), transparent 70%)" }} />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full pointer-events-none opacity-40 blur-[120px]" style={{ background: "radial-gradient(circle, rgba(16,185,129,0.1), transparent 70%)" }} />

      <header className="relative z-10 border-b border-border/50 bg-background/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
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

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="flex flex-col items-center justify-center px-6 pt-20 pb-16 md:pt-28 md:pb-20 text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight max-w-4xl" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
            {t.heroTitle}
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            {t.heroSub}
          </p>

          {/* Data pipeline strip */}
          <div className="mb-10">
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
              {t.dataPipelineLabel}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
              {DATA_SOURCES.map((d) => (
                <span key={d} className="px-3 py-1 rounded-full border border-border bg-card/60 text-xs font-mono text-muted-foreground">
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Link href="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white text-base font-semibold font-mono hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group">
              {t.getStarted} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#platform"
              className="text-sm font-mono text-muted-foreground hover:text-card-foreground transition-colors flex items-center gap-1.5 group">
              {t.exploreCta} <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </section>

        {/* Live snapshot / stats */}
        <section className="max-w-7xl mx-auto px-6 pb-20 md:pb-24" id="platform">
          <div className="flex items-center justify-center gap-2 mb-6 text-xs font-mono text-muted-foreground uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {t.lastUpdated}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((s, i) => <KpiCard key={i} {...s} />)}
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-6 py-20 md:py-24 border-t border-border/60">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-primary">{t.featuresEyebrow}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4 tracking-tight" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              {t.featuresTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{t.featuresSub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <div key={i} className="bg-card border border-border rounded-xl p-6 hover:border-border/80 hover:bg-muted/20 transition-all">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground mb-1.5" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.02em" }}>
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-7xl mx-auto px-6 py-20 md:py-24 border-t border-border/60">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-primary">{t.howEyebrow}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4 tracking-tight" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              {t.howTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{t.howSub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i}>
                <span className="text-2xl font-bold text-primary" style={{ fontFamily: "'Rajdhani', sans-serif" }}>{s.n}</span>
                <h3 className="text-sm font-semibold text-card-foreground mt-2 mb-1.5" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.02em" }}>
                  {s.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Roles */}
        <section className="max-w-7xl mx-auto px-6 py-20 md:py-24 border-t border-border/60">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-primary">{t.rolesEyebrow}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4 tracking-tight" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              {t.rolesTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{t.rolesSub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {roles.map((r) => (
              <Link key={r.id} href="/login"
                className="block text-left p-5 rounded-xl border bg-card border-border hover:border-border/80 hover:bg-muted/20 transition-all">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${r.bg} border ${r.border}`}>
                  <r.Icon className={`w-5 h-5 ${r.color}`} />
                </div>
                <h3 className="text-sm font-semibold text-card-foreground mb-1.5" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.02em" }}>
                  {lang === "ml" ? r.mlLabel : r.label}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {lang === "ml" ? r.mlDesc : r.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-10 md:p-16 text-center">
            <div className="absolute top-[-40%] left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full pointer-events-none opacity-40 blur-[100px]" style={{ background: "radial-gradient(circle, rgba(37,99,235,0.25), transparent 70%)" }} />
            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
                {t.ctaTitle}
              </h2>
              <p className="text-sm text-muted-foreground mb-8">{t.ctaSub}</p>
              <Link href="/login"
                className="inline-flex px-8 py-4 rounded-xl bg-primary text-white text-base font-semibold font-mono hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 items-center justify-center gap-2 group">
                {t.getStarted} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="text-xs font-mono text-muted-foreground mt-6">{t.ctaNote}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
