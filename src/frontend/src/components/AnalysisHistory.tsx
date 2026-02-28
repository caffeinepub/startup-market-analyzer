import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  BarChart3,
  Calendar,
  Eye,
  FileSearch,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { AnalysisResult } from "../backend.d";
import { useDeleteAnalysis, useListAnalyses } from "../hooks/useQueries";

interface AnalysisHistoryProps {
  onViewAnalysis: (result: AnalysisResult) => void;
}

function ScoreBadge({ score }: { score: number }) {
  if (score >= 70) {
    return (
      <Badge className="bg-primary/15 text-primary border-primary/30 border font-semibold text-xs">
        <TrendingUp className="w-3 h-3 mr-1" />
        {score} — Viable
      </Badge>
    );
  }
  if (score >= 40) {
    return (
      <Badge className="bg-warning/15 text-warning border-warning/30 border font-semibold text-xs">
        <BarChart3 className="w-3 h-3 mr-1" />
        {score} — Potential
      </Badge>
    );
  }
  return (
    <Badge className="bg-destructive/15 text-destructive border-destructive/30 border font-semibold text-xs">
      <AlertCircle className="w-3 h-3 mr-1" />
      {score} — Challenging
    </Badge>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="glass-card border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40 bg-muted" />
                <Skeleton className="h-4 w-24 bg-muted" />
              </div>
              <Skeleton className="h-8 w-20 bg-muted" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AnalysisHistory({ onViewAnalysis }: AnalysisHistoryProps) {
  const { data: analyses, isLoading, error } = useListAnalyses();
  const { mutate: deleteAnalysis, isPending: isDeleting } = useDeleteAnalysis();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteAnalysis(deleteTarget, {
      onSuccess: () => {
        toast.success("Analysis deleted");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Failed to delete analysis");
        setDeleteTarget(null);
      },
    });
  };

  if (isLoading) return <HistorySkeleton />;

  if (error) {
    return (
      <Card className="glass-card border-destructive/30">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            Failed to load analyses
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!analyses || analyses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="glass-card border-border/60">
          <CardContent className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-muted/50 border border-border flex items-center justify-center mx-auto mb-4">
              <FileSearch className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">
              No analyses yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Submit your first startup for analysis to see your history here.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const sorted = [...analyses].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  return (
    <>
      <div className="space-y-3">
        <AnimatePresence>
          {sorted.map((analysis, i) => {
            const score = Number(analysis.viabilityScore);
            const date = new Date(Number(analysis.createdAt) / 1_000_000);
            const formattedDate = date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            return (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, scale: 0.97 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Card className="glass-card border-border/60 hover:border-primary/25 transition-all duration-200 group">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <ScoreBadge score={score} />
                          <span className="text-muted-foreground text-xs flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formattedDate}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          ID:{" "}
                          <span className="font-mono">
                            {analysis.id.slice(0, 24)}...
                          </span>
                        </p>
                        <div className="flex gap-3 mt-2">
                          <span className="text-xs text-muted-foreground">
                            TAM:{" "}
                            <span className="text-foreground/80">
                              {analysis.tamEstimate}
                            </span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {analysis.roadmapMilestones.length} milestones
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {analysis.suggestions.length} suggestions
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewAnalysis(analysis)}
                          className="border-border hover:border-primary/50 hover:text-primary text-xs gap-1.5 h-8"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(analysis.id)}
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                          aria-label="Delete analysis"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-foreground">
              Delete analysis?
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              This action cannot be undone. The analysis will be permanently
              removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
