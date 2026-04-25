import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Heart, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createActor } from "../backend";
import { Variant_video_image as MediaType } from "../backend";
import type { Comment, Post, UserSummary } from "../types";

function timeAgo(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const seconds = Math.floor((Date.now() - ms) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

function CommentRow({ comment, index }: { comment: Comment; index: number }) {
  const { actor, isFetching } = useActor(createActor);
  const { data: authorSummary } = useQuery<UserSummary | null>({
    queryKey: ["userSummary", comment.authorId.toText()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserSummary(comment.authorId);
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 5,
  });

  const displayName =
    authorSummary?.username ?? `${comment.authorId.toText().slice(0, 8)}…`;
  const avatarInitials = (authorSummary?.username ?? comment.authorId.toText())
    .slice(0, 2)
    .toUpperCase();
  const avatarUrl = authorSummary?.profilePicture?.getDirectURL();

  return (
    <div className="flex gap-3" data-ocid={`post_detail.item.${index + 1}`}>
      <Avatar className="w-8 h-8 shrink-0">
        {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
        <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
          {avatarInitials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">
          <span className="font-semibold mr-1">@{displayName}</span>
          <span className="break-words">{comment.text}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {timeAgo(comment.createdAt)}
        </p>
      </div>
    </div>
  );
}

export default function PostDetailPage() {
  const { postId } = useParams({ from: "/post/$postId" });
  const navigate = useNavigate();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");

  const postIdBig = BigInt(postId);

  // Fetch post
  const { data: post, isLoading: postLoading } = useQuery<Post | null>({
    queryKey: ["post", postId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPost(postIdBig);
    },
    enabled: !!actor && !isFetching,
  });

  // Fetch author summary
  const { data: author } = useQuery<UserSummary | null>({
    queryKey: ["userSummary", post?.authorId.toText()],
    queryFn: async () => {
      if (!actor || !post) return null;
      return actor.getUserSummary(post.authorId);
    },
    enabled: !!actor && !!post,
    staleTime: 1000 * 60 * 2,
  });

  // Fetch like status
  const { data: isLiked } = useQuery<boolean>({
    queryKey: ["postLiked", postId],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isPostLikedByMe(postIdBig);
    },
    enabled: !!actor && !isFetching,
  });

  // Fetch comments
  const { data: comments, isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["comments", postId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getComments(postIdBig, 30n, null);
    },
    enabled: !!actor && !isFetching,
  });

  // Like / unlike
  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      if (isLiked) return actor.unlikePost(postIdBig);
      return actor.likePost(postIdBig);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["postLiked", postId] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  // Add comment
  const addCommentMutation = useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addComment(postIdBig, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      setCommentText("");
    },
    onError: () => toast.error("Failed to post comment."),
  });

  function handleSendComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;
    addCommentMutation.mutate(commentText.trim());
  }

  if (postLoading) {
    return (
      <div className="max-w-lg mx-auto" data-ocid="post_detail.loading_state">
        <div className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border">
          <Skeleton className="w-8 h-8 rounded-full" />
          <Skeleton className="h-4 w-28 rounded" />
        </div>
        <Skeleton className="w-full aspect-square" />
        <div className="px-4 py-3 space-y-3">
          <div className="flex gap-4">
            <Skeleton className="h-6 w-6 rounded" />
            <Skeleton className="h-6 w-6 rounded" />
          </div>
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-3/4 rounded" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20 px-4"
        data-ocid="post_detail.error_state"
      >
        <p className="text-muted-foreground text-sm">Post not found.</p>
        <Button variant="outline" onClick={() => navigate({ to: "/feed" })}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to feed
        </Button>
      </div>
    );
  }

  const avatarUrl = author?.profilePicture?.getDirectURL();
  const authorName = author?.username ?? "user";
  const initials = authorName.slice(0, 2).toUpperCase();

  return (
    <div
      className="max-w-lg mx-auto flex flex-col min-h-screen"
      data-ocid="post_detail.page"
    >
      {/* Top author bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border sticky top-14 z-10">
        <button
          type="button"
          data-ocid="post_detail.back"
          aria-label="Go back"
          onClick={() => navigate({ to: -1 as never })}
          className="text-foreground hover:text-primary transition-colors mr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar className="w-8 h-8">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={authorName} /> : null}
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <button
          type="button"
          data-ocid="post_detail.author_link"
          onClick={() =>
            navigate({
              to: "/user/$userId",
              params: { userId: post.authorId.toText() },
            })
          }
          className="text-sm font-semibold font-display text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          @{authorName}
        </button>
      </div>

      {/* Media */}
      <div className="bg-black aspect-square w-full overflow-hidden">
        {post.mediaType === MediaType.video ? (
          <video
            src={post.mediaBlob.getDirectURL()}
            className="w-full h-full object-contain"
            controls
            playsInline
          >
            <track kind="captions" />
          </video>
        ) : (
          <img
            src={post.mediaBlob.getDirectURL()}
            alt={post.caption}
            className="w-full h-full object-contain"
          />
        )}
      </div>

      {/* Actions + likes */}
      <div className="px-4 py-3 space-y-2 bg-background">
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-ocid="post_detail.toggle"
            aria-label={isLiked ? "Unlike" : "Like"}
            onClick={() => likeMutation.mutate()}
            disabled={likeMutation.isPending}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-transform active:scale-90"
          >
            <Heart
              className={`w-6 h-6 transition-colors ${
                isLiked
                  ? "fill-destructive text-destructive like-animation"
                  : "text-foreground hover:text-destructive"
              }`}
            />
          </button>
          <MessageCircle className="w-6 h-6 text-foreground" />
          <Send className="w-6 h-6 text-foreground" />
        </div>
        <p className="text-sm font-semibold text-foreground">
          {post.likeCount.toString()} {post.likeCount === 1n ? "like" : "likes"}
        </p>
        {post.caption && (
          <p className="text-sm text-foreground">
            <span className="font-semibold mr-1">@{authorName}</span>
            {post.caption}
          </p>
        )}
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          {timeAgo(post.createdAt)}
        </p>
      </div>

      <Separator />

      {/* Comments */}
      <div
        className="flex-1 px-4 py-3 space-y-4 bg-background"
        data-ocid="post_detail.list"
      >
        {commentsLoading ? (
          <div className="space-y-3" data-ocid="post_detail.loading_state">
            {Array.from({ length: 3 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <div key={i} className="flex gap-3">
                <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-24 rounded" />
                  <Skeleton className="h-3.5 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (comments ?? []).length === 0 ? (
          <p
            className="text-sm text-muted-foreground text-center py-4"
            data-ocid="post_detail.empty_state"
          >
            No comments yet. Be first!
          </p>
        ) : (
          (comments ?? []).map((comment, i) => (
            <CommentRow
              key={comment.id.toString()}
              comment={comment}
              index={i}
            />
          ))
        )}
      </div>

      {/* Comment input */}
      <div className="sticky bottom-16 bg-background border-t border-border px-4 py-2">
        <form onSubmit={handleSendComment} className="flex items-center gap-2">
          <Input
            data-ocid="post_detail.input"
            placeholder="Add a comment…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 h-9 text-sm bg-muted border-0 focus-visible:ring-1"
            maxLength={300}
          />
          <Button
            type="submit"
            data-ocid="post_detail.submit_button"
            variant="ghost"
            size="sm"
            disabled={!commentText.trim() || addCommentMutation.isPending}
            className="text-primary font-semibold shrink-0"
          >
            Post
          </Button>
        </form>
      </div>
    </div>
  );
}
