import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Post, UserSummary } from "../types";
import type { UserId } from "../types";

export function useUserSummary(userId: UserId | undefined) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<UserSummary | null>({
    queryKey: ["userSummary", userId?.toText()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserSummary(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useSearchUsers(searchTerm: string) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<UserSummary[]>({
    queryKey: ["searchUsers", searchTerm],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchUsers(searchTerm);
    },
    enabled: !!actor && !isFetching && searchTerm.trim().length > 0,
    staleTime: 1000 * 30,
  });
}

export function useUserPosts(userId: UserId | undefined) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Post[]>({
    queryKey: ["userPosts", userId?.toText()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getUserPosts(userId, BigInt(30), null);
    },
    enabled: !!actor && !isFetching && !!userId,
    staleTime: 1000 * 60,
  });
}
