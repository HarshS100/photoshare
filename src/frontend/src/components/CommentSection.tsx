import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatDistanceToNow } from "date-fns";
import { Send } from "lucide-react";
import { useState } from "react";
import { useAddComment, useComments } from "../hooks/usePosts";
import { useUserSummary } from "../hooks/usePosts";
import type { Comment, PostId } from "../types";

interface CommentItemProps {
  comment: Comment;
  index: number;
}

function CommentItem({ comment, index }: CommentItemProps) {
  const { data: author } = useUserSummary(comment.authorId.toText());
  const time = formatDistanceToNow(
    new Date(Number(comment.createdAt / 1_000_000n)),
    { addSuffix: true },
  );

  return (
    <div className="flex gap-2.5 py-2" data-ocid={`comment.item.${index}`}>
      <Avatar className="h-7 w-7 shrink-0">
        <AvatarImage src={author?.profilePicture?.getDirectURL()} />
        <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">
          {author?.username?.slice(0, 2).toUpperCase() ?? "??"}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-xs font-semibold text-foreground font-display">
            {author?.username ?? "user"}
          </span>
          <span className="text-xs text-foreground/90 break-words min-w-0">
            {comment.text}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground mt-0.5 block">
          {time}
        </span>
      </div>
    </div>
  );
}

interface CommentSectionProps {
  postId: PostId;
}

export function CommentSection({ postId }: CommentSectionProps) {
  const [text, setText] = useState("");
  const { data: comments, isLoading } = useComments(postId, true);
  const addComment = useAddComment(postId);

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed || addComment.isPending) return;
    setText("");
    await addComment.mutateAsync(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border" data-ocid="comment.section">
      {/* Comment list */}
      <div className="px-4 max-h-48 overflow-y-auto">
        {isLoading ? (
          <div className="py-3 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-2.5">
                <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                <Skeleton className="h-4 flex-1 rounded" />
              </div>
            ))}
          </div>
        ) : !comments?.length ? (
          <p
            className="text-xs text-muted-foreground py-3 text-center"
            data-ocid="comment.empty_state"
          >
            No comments yet. Be the first!
          </p>
        ) : (
          comments.map((comment, i) => (
            <CommentItem
              key={comment.id.toString()}
              comment={comment}
              index={i + 1}
            />
          ))
        )}
      </div>

      {/* Add comment */}
      <div className="px-4 pb-3 pt-2 flex gap-2 items-end border-t border-border/50">
        <Textarea
          data-ocid="comment.input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a comment…"
          rows={1}
          className="resize-none text-sm min-h-[36px] py-2 bg-muted/50 border-input focus-visible:ring-ring"
        />
        <Button
          data-ocid="comment.submit_button"
          size="sm"
          variant="ghost"
          onClick={handleSubmit}
          disabled={!text.trim() || addComment.isPending}
          className="text-primary hover:text-primary/80 h-9 w-9 p-0 shrink-0"
          aria-label="Post comment"
        >
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
}
