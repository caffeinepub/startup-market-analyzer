import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StartupInput {
    id: string;
    name: string;
    createdAt: bigint;
    description: string;
    targetMarket: string;
    stage: string;
    industry: string;
    businessModel: string;
}
export interface RoadmapMilestone {
    title: string;
    timelineMonths: bigint;
    description: string;
    phase: string;
}
export interface AnalysisResult {
    id: string;
    suggestions: Array<string>;
    startupId: string;
    roadmapMilestones: Array<RoadmapMilestone>;
    viabilityScore: bigint;
    tamEstimate: string;
    createdAt: bigint;
    somEstimate: string;
    swotStrengths: Array<string>;
    samEstimate: string;
    swotThreats: Array<string>;
    swotWeaknesses: Array<string>;
    swotOpportunities: Array<string>;
}
export interface backendInterface {
    deleteAnalysis(id: string): Promise<boolean>;
    getAnalysis(id: string): Promise<AnalysisResult | null>;
    listAnalyses(): Promise<Array<AnalysisResult>>;
    submitAnalysis(input: StartupInput): Promise<AnalysisResult>;
}
