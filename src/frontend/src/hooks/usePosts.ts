import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Comment, PostId, UserSummary } from "../types";
import { useAuth } from "./useAuth";

/* ---------- Comments ---------- */

export function useComments(postId: PostId, enabled = false) {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<Comment[]>({
    queryKey: ["comments", postId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getComments(postId, 50n, null);
    },
    enabled: !!actor && !isFetching && isAuthenticated && enabled,
    staleTime: 10_000,
  });
}

export function useAddComment(postId: PostId) {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addComment(postId, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["comments", postId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

/* ---------- Likes ---------- */

export function useIsLiked(postId: PostId) {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<boolean>({
    queryKey: ["liked", postId.toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isPostLikedByMe(postId);
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
  });
}

export function useLikePost(postId: PostId, currentLikeCount: bigint) {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (isCurrentlyLiked: boolean) => {
      if (!actor) throw new Error("Actor not ready");
      if (isCurrentlyLiked) {
        await actor.unlikePost(postId);
      } else {
        await actor.likePost(postId);
      }
      return !isCurrentlyLiked;
    },
    onMutate: async (isCurrentlyLiked: boolean) => {
      const likeKey = ["liked", postId.toString()];
      await queryClient.cancelQueries({ queryKey: likeKey });
      await queryClient.cancelQueries({ queryKey: ["feed"] });

      const prevLiked = queryClient.getQueryData<boolean>(likeKey);

      // Optimistic update — liked state
      queryClient.setQueryData<boolean>(likeKey, !isCurrentlyLiked);

      // Optimistic update — like count in feed
      queryClient.setQueryData<Array<{ id: PostId; likeCount: bigint }>>(
        ["feed"],
        (old) => {
          if (!old) return old;
          return old.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  likeCount: isCurrentlyLiked
                    ? currentLikeCount - 1n
                    : currentLikeCount + 1n,
                }
              : p,
          );
        },
      );

      return { prevLiked };
    },
    onError: (_err, _isCurrentlyLiked, context) => {
      if (context?.prevLiked !== undefined) {
        queryClient.setQueryData(
          ["liked", postId.toString()],
          context.prevLiked,
        );
      }
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["liked", postId.toString()] });
    },
  });
}

/* ---------- User summary ---------- */

export function useUserSummary(userId: string | undefined) {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<UserSummary | null>({
    queryKey: ["userSummary", userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.getUserSummary(Principal.fromText(userId));
    },
    enabled: !!actor && !isFetching && isAuthenticated && !!userId,
    staleTime: 60_000,
  });
}

/* ---------- Create post ---------- */

export function useCreatePost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      mediaBlob: import("../backend").ExternalBlob;
      caption: string;
      mediaType: import("../types").MediaType;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createPost(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}
