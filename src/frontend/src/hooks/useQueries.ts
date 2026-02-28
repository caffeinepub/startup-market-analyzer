import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AnalysisResult, StartupInput } from "../backend.d";
import { useActor } from "./useActor";

export function useListAnalyses() {
  const { actor, isFetching } = useActor();
  return useQuery<AnalysisResult[]>({
    queryKey: ["analyses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAnalyses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAnalysis(id: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AnalysisResult | null>({
    queryKey: ["analysis", id],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAnalysis(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useSubmitAnalysis() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation<AnalysisResult, Error, StartupInput>({
    mutationFn: async (input: StartupInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.submitAnalysis(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analyses"] });
    },
  });
}

export function useDeleteAnalysis() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, string>({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteAnalysis(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analyses"] });
    },
  });
}
