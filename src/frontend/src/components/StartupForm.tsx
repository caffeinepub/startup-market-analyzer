import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  Loader2,
  Rocket,
  Sparkles,
  Target,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { AnalysisResult } from "../backend.d";
import { useSubmitAnalysis } from "../hooks/useQueries";

interface StartupFormProps {
  onSuccess: (result: AnalysisResult, name: string) => void;
}

interface FormData {
  name: string;
  industry: string;
  description: string;
  targetMarket: string;
  businessModel: string;
  stage: string;
}

const INDUSTRIES = [
  "Tech",
  "Fintech",
  "Health",
  "E-commerce",
  "Education",
  "SaaS",
  "Other",
];
const BUSINESS_MODELS = [
  "SaaS/Subscription",
  "Marketplace",
  "E-commerce",
  "Freemium",
  "Consulting",
  "Other",
];
const STAGES = [
  { value: "idea", label: "Idea Stage" },
  { value: "mvp", label: "MVP" },
  { value: "early", label: "Early Stage" },
  { value: "growth", label: "Growth" },
  { value: "scale", label: "Scale" },
];

const steps = [
  {
    id: 1,
    title: "Startup Identity",
    subtitle: "Tell us about your venture",
    icon: Rocket,
    fields: ["name", "industry"],
  },
  {
    id: 2,
    title: "Market Context",
    subtitle: "Who are you building for?",
    icon: Target,
    fields: ["description", "targetMarket"],
  },
  {
    id: 3,
    title: "Business Model",
    subtitle: "How will you monetize?",
    icon: DollarSign,
    fields: ["businessModel", "stage"],
  },
];

export function StartupForm({ onSuccess }: StartupFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    industry: "",
    description: "",
    targetMarket: "",
    businessModel: "",
    stage: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const { mutate, isPending } = useSubmitAnalysis();

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep = (stepIndex: number): boolean => {
    const newErrors: Partial<FormData> = {};
    const step = steps[stepIndex];

    if (step.fields.includes("name") && !formData.name.trim()) {
      newErrors.name = "Startup name is required";
    }
    if (step.fields.includes("industry") && !formData.industry) {
      newErrors.industry = "Please select an industry";
    }
    if (step.fields.includes("description")) {
      if (!formData.description.trim()) {
        newErrors.description = "Description is required";
      } else if (formData.description.trim().length < 50) {
        newErrors.description = "Please provide at least 50 characters";
      }
    }
    if (step.fields.includes("targetMarket") && !formData.targetMarket.trim()) {
      newErrors.targetMarket = "Target market is required";
    }
    if (step.fields.includes("businessModel") && !formData.businessModel) {
      newErrors.businessModel = "Please select a business model";
    }
    if (step.fields.includes("stage") && !formData.stage) {
      newErrors.stage = "Please select a stage";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (!validateStep(currentStep)) return;

    const id = `startup_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const input = {
      id,
      name: formData.name.trim(),
      industry: formData.industry,
      description: formData.description.trim(),
      targetMarket: formData.targetMarket.trim(),
      businessModel: formData.businessModel,
      stage: formData.stage,
      createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    };

    mutate(input, {
      onSuccess: (result) => {
        onSuccess(result, formData.name.trim());
      },
    });
  };

  const step = steps[currentStep];
  const StepIcon = step.icon;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((s, i) => {
            const SIcon = s.icon;
            const isActive = i === currentStep;
            const isComplete = i < currentStep;
            return (
              <div key={s.id} className="flex items-center gap-2">
                <div
                  className={`
                    flex items-center justify-center w-9 h-9 rounded-full border-2 transition-all duration-300
                    ${isComplete ? "bg-primary border-primary" : isActive ? "border-primary bg-primary/10" : "border-border bg-card"}
                  `}
                >
                  <SIcon
                    className={`w-4 h-4 ${isComplete ? "text-primary-foreground" : isActive ? "text-primary" : "text-muted-foreground"}`}
                  />
                </div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-0.5 w-16 mx-1">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: i < currentStep ? "100%" : "0%" }}
                    />
                    <div className="h-full bg-border -mt-0.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="h-1 bg-border rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <Card className="glass-card border-border/60">
            <CardContent className="p-8">
              {/* Step header */}
              <div className="flex items-start gap-4 mb-8">
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                  <StepIcon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {step.title}
                    </h2>
                    <Badge
                      variant="outline"
                      className="text-xs border-border text-muted-foreground"
                    >
                      Step {currentStep + 1} of {steps.length}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {step.subtitle}
                  </p>
                </div>
              </div>

              {/* Step 1: Identity */}
              {currentStep === 0 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="name"
                      className="text-sm font-medium text-foreground flex items-center gap-2"
                    >
                      <Rocket className="w-3.5 h-3.5 text-primary" />
                      Startup Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="e.g., TechVenture AI"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className="bg-muted/50 border-border focus:border-primary transition-colors"
                    />
                    {errors.name && (
                      <p className="text-xs text-destructive">{errors.name}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-primary" />
                      Industry
                    </Label>
                    <Select
                      value={formData.industry}
                      onValueChange={(v) => updateField("industry", v)}
                    >
                      <SelectTrigger className="bg-muted/50 border-border focus:border-primary">
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((ind) => (
                          <SelectItem key={ind} value={ind}>
                            {ind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.industry && (
                      <p className="text-xs text-destructive">
                        {errors.industry}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Market */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium text-foreground flex items-center gap-2"
                    >
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      Describe your startup
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="What problem does your startup solve? What is your unique value proposition? Describe your product or service in detail..."
                      value={formData.description}
                      onChange={(e) =>
                        updateField("description", e.target.value)
                      }
                      className="bg-muted/50 border-border focus:border-primary transition-colors min-h-[130px] resize-none"
                    />
                    <div className="flex items-center justify-between">
                      {errors.description ? (
                        <p className="text-xs text-destructive">
                          {errors.description}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          More detail = better analysis
                        </p>
                      )}
                      <span
                        className={`text-xs ${formData.description.length >= 50 ? "text-primary" : "text-muted-foreground"}`}
                      >
                        {formData.description.length} chars
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="targetMarket"
                      className="text-sm font-medium text-foreground flex items-center gap-2"
                    >
                      <Target className="w-3.5 h-3.5 text-primary" />
                      Target Market
                    </Label>
                    <Input
                      id="targetMarket"
                      placeholder="e.g., SMBs in North America, Gen Z consumers, Healthcare providers"
                      value={formData.targetMarket}
                      onChange={(e) =>
                        updateField("targetMarket", e.target.value)
                      }
                      className="bg-muted/50 border-border focus:border-primary transition-colors"
                    />
                    {errors.targetMarket && (
                      <p className="text-xs text-destructive">
                        {errors.targetMarket}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Business Model */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 text-primary" />
                      Business Model
                    </Label>
                    <Select
                      value={formData.businessModel}
                      onValueChange={(v) => updateField("businessModel", v)}
                    >
                      <SelectTrigger className="bg-muted/50 border-border focus:border-primary">
                        <SelectValue placeholder="How will you generate revenue?" />
                      </SelectTrigger>
                      <SelectContent>
                        {BUSINESS_MODELS.map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.businessModel && (
                      <p className="text-xs text-destructive">
                        {errors.businessModel}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                      <BarChart3 className="w-3.5 h-3.5 text-primary" />
                      Current Stage
                    </Label>
                    <div className="grid grid-cols-5 gap-2">
                      {STAGES.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => updateField("stage", s.value)}
                          className={`
                            py-3 px-1 rounded-lg border text-xs font-medium transition-all duration-200 text-center
                            ${
                              formData.stage === s.value
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-border bg-muted/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                            }
                          `}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    {errors.stage && (
                      <p className="text-xs text-destructive">{errors.stage}</p>
                    )}
                  </div>

                  {/* Summary preview */}
                  {formData.name && (
                    <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <p className="text-xs text-primary font-medium mb-2 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Ready to analyze
                      </p>
                      <p className="text-sm text-foreground font-medium">
                        {formData.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formData.industry} · {formData.businessModel || "—"} ·{" "}
                        {formData.stage || "—"}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
                <Button
                  variant="ghost"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>

                {currentStep < steps.length - 1 ? (
                  <Button
                    onClick={handleNext}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium px-6"
                  >
                    Continue
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isPending}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium px-8 min-w-[180px]"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Run Analysis
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
