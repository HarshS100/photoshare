import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Conversation,
  ConversationId,
  Message,
  UserSummary,
} from "../backend.d";
import { useAuth } from "./useAuth";

const MESSAGES_LIMIT = 50n;
const POLL_INTERVAL = 5_000;

export function useConversations() {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listConversations();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    refetchInterval: POLL_INTERVAL,
    staleTime: 2_000,
  });
}

export function useMessages(conversationId: ConversationId | null) {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<Message[]>({
    queryKey: ["messages", conversationId?.toString()],
    queryFn: async () => {
      if (!actor || conversationId === null) return [];
      return actor.getMessages(conversationId, MESSAGES_LIMIT, null);
    },
    enabled:
      !!actor && !isFetching && isAuthenticated && conversationId !== null,
    refetchInterval: POLL_INTERVAL,
    staleTime: 2_000,
  });
}

export function useSendMessage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      otherUserId,
      text,
    }: { otherUserId: string; text: string }) => {
      if (!actor) throw new Error("Actor not ready");
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.sendMessage(Principal.fromText(otherUserId), text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });
}

export function useUserSummary(userId: string | null) {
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
    staleTime: 1000 * 60 * 5,
  });
}

export function useSearchUsers(searchTerm: string) {
  const { actor, isFetching } = useActor(createActor);
  const { isAuthenticated } = useAuth();

  return useQuery<UserSummary[]>({
    queryKey: ["searchUsers", searchTerm],
    queryFn: async () => {
      if (!actor || !searchTerm.trim()) return [];
      return actor.searchUsers(searchTerm);
    },
    enabled:
      !!actor && !isFetching && isAuthenticated && searchTerm.trim().length > 0,
    staleTime: 30_000,
  });
}
