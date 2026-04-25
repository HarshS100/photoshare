import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ConversationId } from "../backend.d";
import { MessageBubble } from "../components/MessageBubble";
import { useAuth } from "../hooks/useAuth";
import {
  useConversations,
  useMessages,
  useSendMessage,
} from "../hooks/useMessages";
import { useUserSummary } from "../hooks/useMessages";

export default function ConversationPage() {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { conversationId?: string };
  const conversationId = params.conversationId
    ? (BigInt(params.conversationId) as ConversationId)
    : null;

  const { identity } = useAuth();
  const myId = identity?.getPrincipal().toText() ?? null;

  const { data: messages, isLoading } = useMessages(conversationId);
  const { data: conversations } = useConversations();
  const sendMessage = useSendMessage();

  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Find the other participant from conversations list
  const conversation = conversations?.find(
    (c) => c.id.toString() === conversationId?.toString(),
  );
  const otherUserId = conversation
    ? conversation.participantA.toText() === myId
      ? conversation.participantB.toText()
      : conversation.participantA.toText()
    : null;

  const { data: otherUser } = useUserSummary(otherUserId);
  const displayName =
    otherUser?.username ??
    (otherUserId ? `${otherUserId.slice(0, 8)}...` : "User");
  const avatarUrl = otherUser?.profilePicture?.getDirectURL();

  // Scroll to bottom on new messages
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message count change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  async function handleSend() {
    if (!text.trim() || !otherUserId) return;
    const trimmed = text.trim();
    setText("");
    try {
      await sendMessage.mutateAsync({ otherUserId, text: trimmed });
    } catch {
      setText(trimmed);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col min-h-screen" data-ocid="conversation.page">
      {/* Header — sits below main Layout header (top-14) */}
      <div className="fixed top-14 left-0 right-0 z-30 bg-card border-b border-border flex items-center gap-3 px-3 py-2.5 h-14">
        <Button
          variant="ghost"
          size="icon"
          data-ocid="conversation.back_button"
          onClick={() => navigate({ to: "/messages" })}
          aria-label="Back to messages"
          className="-ml-1 shrink-0"
        >
          <ArrowLeft size={20} />
        </Button>

        <Avatar className="h-9 w-9 shrink-0 ring-2 ring-border">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
          <AvatarFallback className="bg-primary/10 text-primary font-display font-semibold text-xs">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <button
          type="button"
          data-ocid="conversation.user_profile_link"
          onClick={() =>
            otherUserId && navigate({ to: `/user/${otherUserId}` })
          }
          className="flex flex-col min-w-0 text-left"
        >
          <span className="font-display font-semibold text-sm text-foreground truncate leading-tight">
            {displayName}
          </span>
          {otherUser && (
            <span className="text-xs text-muted-foreground">
              {otherUser.followerCount.toString()} followers
            </span>
          )}
        </button>
      </div>

      {/* Messages Area — offset for conversation header (top-28) and input bar (pb-20) */}
      <div
        data-ocid="conversation.messages_list"
        className="flex-1 overflow-y-auto pt-28 pb-20 px-4"
      >
        {isLoading && (
          <div
            className="flex flex-col gap-3 py-4"
            data-ocid="conversation.loading_state"
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
              >
                <Skeleton
                  className={`h-10 rounded-2xl ${i % 2 === 0 ? "w-48" : "w-40"}`}
                />
              </div>
            ))}
          </div>
        )}

        {!isLoading && (!messages || messages.length === 0) && (
          <div
            data-ocid="conversation.empty_state"
            className="flex flex-col items-center justify-center h-full gap-3 text-center py-16"
          >
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Send size={24} className="text-primary" />
            </div>
            <div>
              <p className="font-display font-semibold text-foreground">
                Say hello!
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Send your first message to {displayName}
              </p>
            </div>
          </div>
        )}

        {!isLoading && messages && messages.length > 0 && (
          <div className="flex flex-col gap-2 py-3">
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id.toString()}
                message={msg}
                isMine={msg.senderId.toText() === myId}
                index={i + 1}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input Bar — sits above the bottom nav */}
      <div
        data-ocid="conversation.input_bar"
        className="fixed bottom-16 left-0 right-0 z-30 bg-card border-t border-border px-3 py-2.5 flex items-center gap-2"
      >
        <Input
          ref={inputRef}
          data-ocid="conversation.message_input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message..."
          className="flex-1 bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary rounded-full px-4"
          disabled={sendMessage.isPending}
        />
        <Button
          data-ocid="conversation.send_button"
          size="icon"
          onClick={handleSend}
          disabled={!text.trim() || sendMessage.isPending}
          aria-label="Send message"
          className="rounded-full shrink-0 w-10 h-10"
        >
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
}
