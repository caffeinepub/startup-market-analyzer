import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Lightbulb,
  Shield,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type { AnalysisResult } from "../backend.d";
import { exportAnalysisPDF } from "../utils/pdfExport";

interface AnalysisReportProps {
  result: AnalysisResult;
  startupName: string;
  onBack: () => void;
}

function ViabilityGauge({ score }: { score: number }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (score / 100) * circumference;
  const color =
    score >= 70
      ? "oklch(0.72 0.17 162)"
      : score >= 40
        ? "oklch(0.80 0.18 84)"
        : "oklch(0.62 0.22 25)";
  const label =
    score >= 70 ? "Viable" : score >= 40 ? "Potential" : "Challenging";
  const badgeClass =
    score >= 70
      ? "bg-primary/15 text-primary border-primary/30"
      : score >= 40
        ? "bg-warning/15 text-warning border-warning/30"
        : "bg-destructive/15 text-destructive border-destructive/30";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-36 h-36">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 140 140"
          role="img"
          aria-label={`Viability score: ${score} out of 100`}
        >
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-border"
          />
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - strokeDash }}
            transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-4xl font-display font-bold text-foreground leading-none"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            {score}
          </motion.span>
          <span className="text-xs text-muted-foreground font-medium mt-1">
            / 100
          </span>
        </div>
      </div>
      <Badge
        variant="outline"
        className={`text-sm font-semibold px-4 py-1 ${badgeClass}`}
      >
        {label}
      </Badge>
    </div>
  );
}

function MarketCard({
  label,
  value,
  sublabel,
  icon: Icon,
  delay,
}: {
  label: string;
  value: string;
  sublabel: string;
  icon: React.ElementType;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className="glass-card border-border/60 hover:border-primary/30 transition-colors">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <Badge
              variant="outline"
              className="text-[10px] border-border text-muted-foreground"
            >
              {sublabel}
            </Badge>
          </div>
          <div className="text-lg font-display font-bold text-foreground leading-tight mb-1">
            {value}
          </div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SwotQuadrant({
  title,
  items,
  icon: Icon,
  colorClass,
  bgClass,
  delay,
}: {
  title: string;
  items: string[];
  icon: React.ElementType;
  colorClass: string;
  bgClass: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.35 }}
      className="h-full"
    >
      <Card className="glass-card border-border/60 h-full">
        <CardHeader className="pb-3 pt-4 px-4">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${bgClass} w-fit`}
          >
            <Icon className={`w-3.5 h-3.5 ${colorClass}`} />
            <span
              className={`text-xs font-bold uppercase tracking-wider ${colorClass}`}
            >
              {title}
            </span>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-foreground/85"
              >
                <ChevronRight
                  className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${colorClass}`}
                />
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function RoadmapTimeline({
  milestones,
}: {
  milestones: AnalysisResult["roadmapMilestones"];
}) {
  const phaseColors: Record<string, string> = {
    foundation: "text-primary border-primary bg-primary/10",
    validation: "text-warning border-warning bg-warning/10",
    growth: "text-blue-400 border-blue-400 bg-blue-400/10",
    scale: "text-purple-400 border-purple-400 bg-purple-400/10",
  };

  return (
    <div className="relative">
      <div className="absolute left-[17px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-primary via-border to-transparent" />
      <div className="space-y-6">
        {milestones.map((milestone, i) => {
          const phaseKey = milestone.phase.toLowerCase();
          const colorClass =
            phaseColors[phaseKey] ||
            "text-primary border-primary bg-primary/10";

          return (
            <motion.div
              key={`${milestone.title}-${i}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.4 }}
              className="flex gap-4"
            >
              <div className="relative z-10 flex-shrink-0 mt-1">
                <div className="timeline-dot" />
              </div>
              <div className="flex-1 pb-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h4 className="font-display font-semibold text-foreground text-sm">
                    {milestone.title}
                  </h4>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${colorClass}`}
                  >
                    {milestone.phase}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] border-border text-muted-foreground"
                  >
                    {String(milestone.timelineMonths)}mo
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function AnalysisReport({
  result,
  startupName,
  onBack,
}: AnalysisReportProps) {
  const score = Number(result.viabilityScore);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* Top bar */}
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-between flex-wrap gap-3"
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          New Analysis
        </button>
        <Button
          onClick={() => exportAnalysisPDF(result, startupName)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium gap-2"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </Button>
      </motion.div>

      {/* Hero card */}
      <motion.div variants={itemVariants}>
        <Card className="glass-card border-border/60 overflow-hidden">
          <div className="relative p-6 sm:p-8">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-primary/3 blur-2xl pointer-events-none" />

            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <ViabilityGauge score={score} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-xs text-primary font-semibold uppercase tracking-widest">
                    Market Analysis Complete
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">
                  {startupName}
                </h1>
                <p className="text-sm text-muted-foreground mb-4 max-w-lg">
                  Your startup has been analyzed across market sizing,
                  competitive landscape, and strategic positioning.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="border-border text-muted-foreground text-xs"
                  >
                    <BarChart3 className="w-3 h-3 mr-1" />
                    Market Validated
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-border text-muted-foreground text-xs"
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Roadmap Generated
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-border text-muted-foreground text-xs"
                  >
                    <Lightbulb className="w-3 h-3 mr-1" />
                    {result.suggestions.length} Suggestions
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Market sizing */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Market Sizing
          </h2>
          <Separator className="flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MarketCard
            label="Total Addressable Market"
            value={result.tamEstimate}
            sublabel="TAM"
            icon={Globe}
            delay={0.1}
          />
          <MarketCard
            label="Serviceable Addressable Market"
            value={result.samEstimate}
            sublabel="SAM"
            icon={Target}
            delay={0.15}
          />
          <MarketCard
            label="Serviceable Obtainable Market"
            value={result.somEstimate}
            sublabel="SOM"
            icon={TrendingUp}
            delay={0.2}
          />
        </div>
      </motion.div>

      {/* SWOT */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            SWOT Analysis
          </h2>
          <Separator className="flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SwotQuadrant
            title="Strengths"
            items={result.swotStrengths}
            icon={CheckCircle2}
            colorClass="text-primary"
            bgClass="bg-primary/10"
            delay={0.1}
          />
          <SwotQuadrant
            title="Weaknesses"
            items={result.swotWeaknesses}
            icon={AlertTriangle}
            colorClass="text-destructive"
            bgClass="bg-destructive/10"
            delay={0.15}
          />
          <SwotQuadrant
            title="Opportunities"
            items={result.swotOpportunities}
            icon={TrendingUp}
            colorClass="text-blue-400"
            bgClass="bg-blue-400/10"
            delay={0.2}
          />
          <SwotQuadrant
            title="Threats"
            items={result.swotThreats}
            icon={AlertTriangle}
            colorClass="text-warning"
            bgClass="bg-warning/10"
            delay={0.25}
          />
        </div>
      </motion.div>

      {/* Roadmap */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Target className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Roadmap
          </h2>
          <Separator className="flex-1 bg-border" />
        </div>
        <Card className="glass-card border-border/60">
          <CardContent className="p-6">
            <RoadmapTimeline milestones={result.roadmapMilestones} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Suggestions */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <Lightbulb className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Strategic Suggestions
          </h2>
          <Separator className="flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {result.suggestions.map((suggestion, i) => (
            <motion.div
              key={suggestion.slice(0, 40)}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.35 }}
            >
              <Card className="glass-card border-border/60 hover:border-primary/30 transition-colors">
                <CardContent className="p-4 flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary">
                    {i + 1}
                  </div>
                  <p className="text-sm text-foreground/85 leading-relaxed">
                    {suggestion}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Download CTA */}
      <motion.div variants={itemVariants}>
        <Card className="glass-card border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-4 justify-between">
            <div>
              <h3 className="font-display font-bold text-foreground mb-1">
                Save your complete analysis
              </h3>
              <p className="text-sm text-muted-foreground">
                Download a professionally formatted PDF with all insights,
                roadmap, and recommendations.
              </p>
            </div>
            <Button
              onClick={() => exportAnalysisPDF(result, startupName)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium gap-2 flex-shrink-0 px-8"
              size="lg"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
