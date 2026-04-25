import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import type { Message } from "../backend.d";

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  index: number;
}

function timestampToDate(ts: bigint): Date {
  return new Date(Number(ts) / 1_000_000);
}

export function MessageBubble({ message, isMine, index }: MessageBubbleProps) {
  const timeAgo = formatDistanceToNowStrict(
    timestampToDate(message.createdAt),
    {
      addSuffix: true,
    },
  );

  return (
    <div
      data-ocid={`conversation.message.${index}`}
      className={cn(
        "flex flex-col gap-1 max-w-[75%]",
        isMine ? "items-end self-end" : "items-start self-start",
      )}
    >
      <div
        className={cn(
          "px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words",
          isMine
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-muted text-foreground rounded-bl-sm",
        )}
      >
        {message.text}
      </div>
      <span className="text-[10px] text-muted-foreground px-1">{timeAgo}</span>
    </div>
  );
}
