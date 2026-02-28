import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import {
  Activity,
  BarChart3,
  ExternalLink,
  History,
  Rocket,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { AnalysisResult } from "./backend.d";
import { AnalysisHistory } from "./components/AnalysisHistory";
import { AnalysisReport } from "./components/AnalysisReport";
import { StartupForm } from "./components/StartupForm";

type View = "form" | "result" | "history";

export default function App() {
  const [view, setView] = useState<View>("form");
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(
    null,
  );
  const [startupName, setStartupName] = useState<string>("");

  const handleAnalysisSuccess = (result: AnalysisResult, name: string) => {
    setCurrentResult(result);
    setStartupName(name);
    setView("result");
  };

  const handleViewHistoryItem = (result: AnalysisResult) => {
    setCurrentResult(result);
    setStartupName(result.id);
    setView("result");
  };

  const navItems: { id: View; label: string; icon: React.ElementType }[] = [
    { id: "form", label: "Analyze", icon: Sparkles },
    { id: "history", label: "History", icon: History },
  ];

  return (
    <div className="min-h-screen bg-background noise-bg flex flex-col">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/4 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/3 blur-[100px]" />
        <div className="absolute top-[50%] left-[60%] w-[300px] h-[300px] rounded-full bg-primary/3 blur-[80px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/60 bg-background/70 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              type="button"
              onClick={() => setView("form")}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <div>
                <span className="font-display font-bold text-foreground text-sm leading-none block">
                  MarketLens
                </span>
                <span className="text-[10px] text-muted-foreground leading-none">
                  Startup Analyzer
                </span>
              </div>
            </button>

            {/* Nav */}
            <nav
              className="flex items-center gap-1"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  view === item.id || (view === "result" && item.id === "form");
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`
                      flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150
                      ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }
                    `}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {view === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                {/* Hero */}
                <div className="text-center mb-10">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold mb-5"
                  >
                    <Rocket className="w-3 h-3" />
                    AI-Powered Market Validation
                  </motion.div>
                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-4 leading-tight"
                  >
                    Validate Your{" "}
                    <span className="text-gradient-emerald">Startup Idea</span>
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-base text-muted-foreground max-w-xl mx-auto"
                  >
                    Get a comprehensive market analysis, SWOT breakdown,
                    TAM/SAM/SOM sizing, strategic roadmap, and actionable
                    suggestions — all in seconds.
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35, duration: 0.5 }}
                    className="flex items-center justify-center gap-3 mt-4 flex-wrap"
                  >
                    {[
                      "Market Sizing",
                      "SWOT Analysis",
                      "Roadmap",
                      "PDF Export",
                    ].map((feature) => (
                      <Badge
                        key={feature}
                        variant="outline"
                        className="border-border text-muted-foreground text-xs"
                      >
                        {feature}
                      </Badge>
                    ))}
                  </motion.div>
                </div>

                <StartupForm
                  onSuccess={(result, name) => {
                    handleAnalysisSuccess(result, name);
                  }}
                />
              </motion.div>
            )}

            {view === "result" && currentResult && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <AnalysisReport
                  result={currentResult}
                  startupName={startupName}
                  onBack={() => setView("form")}
                />
              </motion.div>
            )}

            {view === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <div className="max-w-3xl mx-auto">
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                        <BarChart3 className="w-5 h-5 text-primary" />
                      </div>
                      <h1 className="font-display text-2xl font-bold text-foreground">
                        Analysis History
                      </h1>
                    </div>
                    <p className="text-sm text-muted-foreground ml-12">
                      Review and revisit your previous startup analyses.
                    </p>
                  </div>
                  <AnalysisHistory onViewAnalysis={handleViewHistoryItem} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/40 py-5 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} MarketLens. Built with ♥ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-0.5"
            >
              caffeine.ai
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground">
              Startup Market Analyzer v1.0
            </span>
          </div>
        </div>
      </footer>

      <Toaster />
    </div>
  );
}
