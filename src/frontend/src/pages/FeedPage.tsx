import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { PlusSquare, Users } from "lucide-react";
import { useState } from "react";
import { PostCard } from "../components/PostCard";
import { StoriesViewer } from "../components/StoriesViewer";
import type { StoryGroup } from "../components/StoryBar";
import { StoryBar } from "../components/StoryBar";
import { StoryUploadModal } from "../components/StoryUploadModal";
import { UploadModal } from "../components/UploadModal";
import { useAuth } from "../hooks/useAuth";
import { useFeed } from "../hooks/useFeed";
import { useStories } from "../hooks/useStories";

function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid={`feed.loading_state.${i}`}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="w-full aspect-square" />
          <div className="px-4 py-3 space-y-2">
            <div className="flex gap-3">
              <Skeleton className="h-7 w-14" />
              <Skeleton className="h-7 w-14" />
            </div>
            <Skeleton className="h-3.5 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyFeed() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-5 py-20 px-8 text-center"
      data-ocid="feed.empty_state"
    >
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
        <Users size={36} className="text-primary" />
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display text-xl font-bold text-foreground">
          Your feed is empty
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          Follow people to see their photos and videos here. Or be the first to
          share something!
        </p>
      </div>
      <Link to="/explore" data-ocid="feed.explore_link">
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6">
          Find people to follow
        </Button>
      </Link>
    </div>
  );
}

export default function FeedPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [storyUploadOpen, setStoryUploadOpen] = useState(false);
  const [activeStoryGroup, setActiveStoryGroup] = useState<StoryGroup | null>(
    null,
  );
  const { data: posts, isLoading, isError } = useFeed();
  const { data: stories } = useStories();
  const { identity } = useAuth();

  const storyGroups: StoryGroup[] = (() => {
    if (!stories) return [];
    const map = new Map<string, StoryGroup>();
    const now = BigInt(Date.now()) * 1_000_000n;
    for (const story of stories) {
      if (story.expiresAt < now) continue;
      const key = story.authorId.toText();
      if (!map.has(key)) {
        map.set(key, {
          authorId: key,
          username: key.slice(0, 8),
          stories: [],
          hasUnviewed: true,
        });
      }
      map.get(key)!.stories.push(story);
    }
    return Array.from(map.values());
  })();

  const currentUserId = identity?.getPrincipal();

  return (
    <div className="max-w-lg mx-auto" data-ocid="feed.page">
      {/* Story Bar */}
      <StoryBar
        onStoryGroupClick={(group) => setActiveStoryGroup(group)}
        onAddStoryClick={() => setStoryUploadOpen(true)}
        currentUserId={currentUserId}
      />

      <div className="px-4 py-4">
        {/* Upload FAB */}
        <Button
          onClick={() => setUploadOpen(true)}
          className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-smooth"
          size="icon"
          aria-label="Create new post"
          data-ocid="feed.upload_button"
        >
          <PlusSquare size={24} />
        </Button>

        {/* Feed content */}
        {isLoading ? (
          <FeedSkeleton />
        ) : isError ? (
          <div
            className="flex flex-col items-center gap-3 py-16 text-center"
            data-ocid="feed.error_state"
          >
            <p className="text-muted-foreground text-sm">
              Failed to load feed. Please try again.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        ) : !posts?.length ? (
          <EmptyFeed />
        ) : (
          <div className="space-y-5">
            {posts.map((post, i) => (
              <PostCard key={post.id.toString()} post={post} index={i + 1} />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
      <StoryUploadModal
        open={storyUploadOpen}
        onClose={() => setStoryUploadOpen(false)}
      />

      {/* Stories Viewer */}
      {activeStoryGroup && (
        <StoriesViewer
          group={activeStoryGroup}
          allGroups={storyGroups}
          onClose={() => setActiveStoryGroup(null)}
          onNavigateGroup={(group) => setActiveStoryGroup(group)}
        />
      )}
    </div>
  );
}
