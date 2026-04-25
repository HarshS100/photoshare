import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNowStrict } from "date-fns";
import type { Conversation } from "../backend.d";
import { useAuth } from "../hooks/useAuth";
import { useUserSummary } from "../hooks/useMessages";

interface ConversationRowProps {
  conversation: Conversation;
  onClick: () => void;
  index: number;
}

function timestampToDate(ts: bigint): Date {
  return new Date(Number(ts) / 1_000_000);
}

function useOtherUserId(
  conversation: Conversation,
  currentUserId: string | null,
) {
  const myPrincipal = currentUserId ?? "";
  const participantAStr = conversation.participantA.toText();
  const participantBStr = conversation.participantB.toText();
  return participantAStr === myPrincipal ? participantBStr : participantAStr;
}

export function ConversationRow({
  conversation,
  onClick,
  index,
}: ConversationRowProps) {
  const { identity } = useAuth();
  const currentUserId = identity?.getPrincipal().toText() ?? null;
  const otherUserId = useOtherUserId(conversation, currentUserId);

  const { data: userSummary, isLoading } = useUserSummary(otherUserId);

  const avatarUrl = userSummary?.profilePicture?.getDirectURL();
  const displayName = userSummary?.username ?? `${otherUserId.slice(0, 8)}...`;
  const lastMsg = conversation.lastMessageText ?? "";
  const lastAt = conversation.lastMessageAt
    ? formatDistanceToNowStrict(timestampToDate(conversation.lastMessageAt), {
        addSuffix: true,
      })
    : "";

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 px-4 py-3">
        <Skeleton className="h-12 w-12 rounded-full shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          <Skeleton className="h-4 w-28 rounded" />
          <Skeleton className="h-3 w-44 rounded" />
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      data-ocid={`conversations.item.${index}`}
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 active:bg-muted transition-colors duration-150 text-left"
    >
      <Avatar className="h-12 w-12 shrink-0 ring-2 ring-border">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
        <AvatarFallback className="bg-primary/10 text-primary font-display font-semibold text-sm">
          {displayName.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-sm text-foreground truncate font-display">
            {displayName}
          </span>
          {lastAt && (
            <span className="text-xs text-muted-foreground shrink-0">
              {lastAt}
            </span>
          )}
        </div>
        {lastMsg ? (
          <p className="text-sm text-muted-foreground truncate mt-0.5">
            {lastMsg}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground/60 italic mt-0.5">
            No messages yet
          </p>
        )}
      </div>
    </button>
  );
}
