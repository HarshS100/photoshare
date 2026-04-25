import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { MessageCircle, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import type { UserSummary } from "../backend.d";
import { ConversationRow } from "../components/ConversationRow";
import { useConversations } from "../hooks/useMessages";
import { useSearchUsers } from "../hooks/useMessages";
import { useSendMessage } from "../hooks/useMessages";

export default function MessagesPage() {
  const navigate = useNavigate();
  const [showPicker, setShowPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: conversations, isLoading } = useConversations();
  const { data: searchResults, isLoading: searching } =
    useSearchUsers(searchTerm);
  const sendMessage = useSendMessage();

  function openConversation(conversationId: string) {
    navigate({ to: `/messages/${conversationId}` });
  }

  async function startConversation(user: UserSummary) {
    try {
      const msg = await sendMessage.mutateAsync({
        otherUserId: user.id.toText(),
        text: "👋 Hey!",
      });
      setShowPicker(false);
      setSearchTerm("");
      navigate({ to: `/messages/${msg.conversationId.toString()}` });
    } catch {
      // conversation may already exist — navigate by finding it
      setShowPicker(false);
      setSearchTerm("");
    }
  }

  return (
    <div className="flex flex-col h-full" data-ocid="messages.page">
      {/* Header */}
      <div className="sticky top-14 z-10 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="font-display font-bold text-lg text-foreground">
          Messages
        </h1>
        <Button
          variant="ghost"
          size="icon"
          data-ocid="messages.new_conversation_button"
          onClick={() => setShowPicker(true)}
          aria-label="New message"
          className="text-primary hover:bg-primary/10"
        >
          <Plus size={22} />
        </Button>
      </div>

      {/* New Conversation Picker */}
      {showPicker && (
        <div
          data-ocid="messages.user_picker"
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col"
        >
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowPicker(false);
                setSearchTerm("");
              }}
              data-ocid="messages.user_picker.close_button"
              aria-label="Close picker"
            >
              <X size={20} />
            </Button>
            <h2 className="font-display font-semibold text-base flex-1">
              New Message
            </h2>
          </div>

          <div className="px-4 py-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                data-ocid="messages.user_picker.search_input"
                className="pl-9"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {searching && (
              <div className="flex flex-col gap-1 px-4 py-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 w-32 rounded" />
                  </div>
                ))}
              </div>
            )}

            {!searching &&
              searchTerm.trim().length > 0 &&
              searchResults?.length === 0 && (
                <div
                  data-ocid="messages.user_picker.empty_state"
                  className="text-center py-12"
                >
                  <p className="text-muted-foreground text-sm">
                    No users found
                  </p>
                </div>
              )}

            {!searching &&
              searchResults &&
              searchResults.map((user, i) => (
                <button
                  key={user.id.toText()}
                  type="button"
                  data-ocid={`messages.user_picker.item.${i + 1}`}
                  onClick={() => startConversation(user)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 active:bg-muted transition-colors text-left"
                >
                  <Avatar className="h-10 w-10 shrink-0">
                    {user.profilePicture && (
                      <AvatarImage
                        src={user.profilePicture.getDirectURL()}
                        alt={user.username}
                      />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary font-display font-semibold text-sm">
                      {user.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm font-display truncate">
                      {user.username}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.followerCount.toString()} followers
                    </p>
                  </div>
                </button>
              ))}

            {!searchTerm.trim() && (
              <div className="flex flex-col items-center justify-center py-16 gap-3 px-8 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Search size={24} className="text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Search for people to message
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Conversations List */}
      {isLoading && (
        <div className="flex flex-col" data-ocid="messages.loading_state">
          {Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-12 w-12 rounded-full shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                <Skeleton className="h-4 w-28 rounded" />
                <Skeleton className="h-3 w-44 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && conversations?.length === 0 && (
        <div
          data-ocid="messages.empty_state"
          className="flex flex-col items-center justify-center flex-1 gap-4 px-8 py-20 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <MessageCircle size={36} className="text-primary" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-foreground mb-1">
              No messages yet
            </h2>
            <p className="text-muted-foreground text-sm">
              Start a conversation with someone you follow
            </p>
          </div>
          <Button
            data-ocid="messages.empty_state.new_conversation_button"
            onClick={() => setShowPicker(true)}
            className="mt-2"
          >
            <Plus size={16} className="mr-1.5" />
            New Message
          </Button>
        </div>
      )}

      {!isLoading && conversations && conversations.length > 0 && (
        <div
          className="flex flex-col divide-y divide-border"
          data-ocid="messages.list"
        >
          {conversations.map((conv, i) => (
            <ConversationRow
              key={conv.id.toString()}
              conversation={conv}
              index={i + 1}
              onClick={() => openConversation(conv.id.toString())}
            />
          ))}
        </div>
      )}
    </div>
  );
}
