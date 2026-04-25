import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { UserId } from "../types";

export function useIsFollowing(targetUserId: UserId | undefined) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<boolean>({
    queryKey: ["isFollowing", targetUserId?.toText()],
    queryFn: async () => {
      if (!actor || !targetUserId) return false;
      return actor.isFollowing(targetUserId);
    },
    enabled: !!actor && !isFetching && !!targetUserId,
    staleTime: 1000 * 60,
  });
}

export function useFollowToggle(targetUserId: UserId | undefined) {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  const follow = useMutation({
    mutationFn: async () => {
      if (!actor || !targetUserId) throw new Error("Not ready");
      return actor.followUser(targetUserId);
    },
    onMutate: async () => {
      const key = ["isFollowing", targetUserId?.toText()];
      await queryClient.cancelQueries({ queryKey: key });
      const prev = queryClient.getQueryData<boolean>(key);
      queryClient.setQueryData(key, true);
      // Optimistically bump follower count
      const summaryKey = ["userSummary", targetUserId?.toText()];
      queryClient.setQueryData(
        summaryKey,
        (old: { followerCount: bigint } | null | undefined) =>
          old ? { ...old, followerCount: old.followerCount + BigInt(1) } : old,
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev !== undefined) {
        queryClient.setQueryData(
          ["isFollowing", targetUserId?.toText()],
          ctx.prev,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["isFollowing", targetUserId?.toText()],
      });
      queryClient.invalidateQueries({
        queryKey: ["userSummary", targetUserId?.toText()],
      });
    },
  });

  const unfollow = useMutation({
    mutationFn: async () => {
      if (!actor || !targetUserId) throw new Error("Not ready");
      return actor.unfollowUser(targetUserId);
    },
    onMutate: async () => {
      const key = ["isFollowing", targetUserId?.toText()];
      await queryClient.cancelQueries({ queryKey: key });
      const prev = queryClient.getQueryData<boolean>(key);
      queryClient.setQueryData(key, false);
      const summaryKey = ["userSummary", targetUserId?.toText()];
      queryClient.setQueryData(
        summaryKey,
        (old: { followerCount: bigint } | null | undefined) =>
          old
            ? {
                ...old,
                followerCount:
                  old.followerCount > BigInt(0)
                    ? old.followerCount - BigInt(1)
                    : BigInt(0),
              }
            : old,
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev !== undefined) {
        queryClient.setQueryData(
          ["isFollowing", targetUserId?.toText()],
          ctx.prev,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["isFollowing", targetUserId?.toText()],
      });
      queryClient.invalidateQueries({
        queryKey: ["userSummary", targetUserId?.toText()],
      });
    },
  });

  return { follow, unfollow };
}
