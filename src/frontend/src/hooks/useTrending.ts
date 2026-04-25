import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Post } from "../types";

export function useTrendingPosts() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Post[]>({
    queryKey: ["trending-posts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTrendingPosts();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}
