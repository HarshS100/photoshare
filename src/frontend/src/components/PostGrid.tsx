import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@tanstack/react-router";
import { ImageIcon, PlayCircle } from "lucide-react";
import { MediaType } from "../types";
import type { Post } from "../types";

interface PostGridProps {
  posts: Post[];
  isLoading?: boolean;
  emptyMessage?: string;
}

function PostThumbnail({ post, index }: { post: Post; index: number }) {
  const router = useRouter();
  const isVideo = post.mediaType === MediaType.video;
  const mediaUrl = post.mediaBlob.getDirectURL();

  const handleNav = () =>
    router.navigate({
      to: "/post/$postId",
      params: { postId: post.id.toString() },
    });

  return (
    <button
      type="button"
      className="relative aspect-square bg-muted overflow-hidden cursor-pointer group w-full"
      onClick={handleNav}
      data-ocid={`post-grid.item.${index + 1}`}
    >
      {isVideo ? (
        <>
          <video
            src={mediaUrl}
            className="w-full h-full object-cover transition-smooth group-hover:scale-105"
            muted
            preload="metadata"
          />
          <div className="absolute top-1.5 right-1.5 text-white drop-shadow">
            <PlayCircle className="h-5 w-5 fill-white/60" />
          </div>
        </>
      ) : (
        <img
          src={mediaUrl}
          alt={post.caption}
          className="w-full h-full object-cover transition-smooth group-hover:scale-105"
          loading="lazy"
        />
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-smooth flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
        <span className="text-white font-semibold text-sm drop-shadow">
          ♥ {Number(post.likeCount).toLocaleString()}
        </span>
        <span className="text-white font-semibold text-sm drop-shadow">
          💬 {Number(post.commentCount).toLocaleString()}
        </span>
      </div>
    </button>
  );
}

function PostGridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-0.5">
      {Array.from({ length: 9 }, (_, i) => `sk-${i}`).map((k) => (
        <Skeleton key={k} className="aspect-square w-full rounded-none" />
      ))}
    </div>
  );
}

export function PostGrid({
  posts,
  isLoading = false,
  emptyMessage,
}: PostGridProps) {
  if (isLoading) return <PostGridSkeleton />;

  if (posts.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground"
        data-ocid="post-grid.empty_state"
      >
        <ImageIcon className="h-12 w-12 opacity-30" />
        <p className="text-sm font-medium">{emptyMessage ?? "No posts yet"}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-0.5" data-ocid="post-grid.list">
      {posts.map((post, i) => (
        <PostThumbnail key={post.id.toString()} post={post} index={i} />
      ))}
    </div>
  );
}
