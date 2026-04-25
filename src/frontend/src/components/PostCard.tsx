import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useIsLiked, useLikePost, useUserSummary } from "../hooks/usePosts";
import type { Post } from "../types";
import { MediaType } from "../types";
import { CommentSection } from "./CommentSection";

interface PostCardProps {
  post: Post;
  index: number;
}

export function PostCard({ post, index }: PostCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);

  const { data: author } = useUserSummary(post.authorId.toText());
  const { data: isLiked = false } = useIsLiked(post.id);
  const likeMutation = useLikePost(post.id, post.likeCount);

  const authorId = post.authorId.toText();
  const mediaUrl = post.mediaBlob.getDirectURL();
  const time = formatDistanceToNow(
    new Date(Number(post.createdAt / 1_000_000n)),
    { addSuffix: true },
  );

  const handleLike = () => {
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 650);
    likeMutation.mutate(isLiked);
  };

  return (
    <article
      className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs"
      data-ocid={`feed.item.${index}`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Link
          to="/user/$userId"
          params={{ userId: authorId }}
          data-ocid={`feed.item.${index}.avatar_link`}
        >
          <Avatar className="h-9 w-9 ring-2 ring-primary/20">
            <AvatarImage src={author?.profilePicture?.getDirectURL()} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
              {author?.username?.slice(0, 2).toUpperCase() ?? "??"}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            to="/user/$userId"
            params={{ userId: authorId }}
            data-ocid={`feed.item.${index}.username_link`}
          >
            <p className="text-sm font-semibold font-display text-foreground truncate hover:text-primary transition-colors duration-200">
              {author?.username ?? "Loading…"}
            </p>
          </Link>
          <p className="text-[11px] text-muted-foreground">{time}</p>
        </div>
      </div>

      {/* Media */}
      <div className="w-full bg-muted aspect-square overflow-hidden">
        {post.mediaType === MediaType.video ? (
          <video
            src={mediaUrl}
            controls
            playsInline
            className="w-full h-full object-cover"
            data-ocid={`feed.item.${index}.video`}
          >
            <track kind="captions" />
          </video>
        ) : (
          <img
            src={mediaUrl}
            alt={post.caption || "Post image"}
            className="w-full h-full object-cover"
            loading="lazy"
            data-ocid={`feed.item.${index}.image`}
          />
        )}
      </div>

      {/* Actions */}
      <div className="px-4 pt-3 pb-1 flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={likeMutation.isPending}
          data-ocid={`feed.item.${index}.like_button`}
          aria-label={isLiked ? "Unlike post" : "Like post"}
          className="flex items-center gap-1.5 h-9 px-2 hover:bg-transparent"
        >
          <Heart
            size={22}
            className={`transition-colors duration-200 ${
              likeAnimating ? "like-animation" : ""
            } ${isLiked ? "fill-primary text-primary" : "text-foreground/70 hover:text-primary"}`}
          />
          <span className="text-sm font-semibold text-foreground/80 tabular-nums">
            {post.likeCount.toString()}
          </span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCommentsOpen((v) => !v)}
          data-ocid={`feed.item.${index}.comment_button`}
          aria-label="Toggle comments"
          className="flex items-center gap-1.5 h-9 px-2 hover:bg-transparent"
        >
          <MessageCircle
            size={22}
            className={`transition-colors duration-200 ${
              commentsOpen
                ? "fill-primary/20 text-primary"
                : "text-foreground/70 hover:text-primary"
            }`}
          />
          <span className="text-sm font-semibold text-foreground/80 tabular-nums">
            {post.commentCount.toString()}
          </span>
        </Button>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pb-3">
          <p className="text-sm text-foreground leading-snug">
            <span className="font-semibold font-display mr-1">
              {author?.username ?? ""}
            </span>
            {post.caption}
          </p>
        </div>
      )}

      {/* Comments */}
      {commentsOpen && <CommentSection postId={post.id} />}
    </article>
  );
}
