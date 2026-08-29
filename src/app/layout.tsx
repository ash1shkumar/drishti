import type { Metadata } from "next";
import "../styles/index.css";

export const metadata: Metadata = {
  title: "Drishti - Metro Operations Intelligence",
  description: "Real-time fleet intelligence, AI-powered scheduling, and role-based command",
};

import { LangProvider } from "@/lib/lang-context";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-background text-foreground">
        <LangProvider>
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
