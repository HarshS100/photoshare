import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { StoryId } from "../backend.d";
import { useAuth } from "./useAuth";

export function useStories() {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["stories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFollowedStories();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useMyStories() {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["myStories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyStories();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
  });
}

export function useCreateStory() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      mediaUrl: import("../backend").ExternalBlob;
      mediaType: import("../backend").Variant_video_image;
      textOverlay?: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createStory(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      queryClient.invalidateQueries({ queryKey: ["myStories"] });
    },
  });
}

export function useViewStory() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: StoryId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.viewStory(storyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
    },
  });
}
