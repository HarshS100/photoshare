import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Post } from "../types";
import { useAuth } from "./useAuth";

const FEED_LIMIT = 30n;
const POLL_INTERVAL = 10_000; // 10 seconds

export function useFeed() {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<Post[]>({
    queryKey: ["feed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeed(FEED_LIMIT, null);
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    refetchInterval: POLL_INTERVAL,
    staleTime: 5_000,
  });
}
