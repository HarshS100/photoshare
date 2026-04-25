import { Skeleton } from "@/components/ui/skeleton";
import type { Story, UserId } from "../backend.d";
import { useAuth } from "../hooks/useAuth";
import { useStories } from "../hooks/useStories";

interface StoryBubbleProps {
  label: string;
  avatarUrl?: string;
  initials: string;
  viewed?: boolean;
  isAdd?: boolean;
  onClick: () => void;
  index?: number;
}

function StoryBubble({
  label,
  avatarUrl,
  initials,
  viewed = false,
  isAdd = false,
  onClick,
  index,
}: StoryBubbleProps) {
  const ringClass = isAdd
    ? "ring-2 ring-border"
    : viewed
      ? "ring-2 ring-muted-foreground/30"
      : "ring-2 ring-offset-2 ring-offset-background ring-primary";

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 flex-shrink-0 group"
      data-ocid={isAdd ? "stories.add_button" : `stories.bubble.${index}`}
      aria-label={isAdd ? "Add story" : `View ${label}'s story`}
    >
      <div
        className={`relative w-16 h-16 rounded-full ${ringClass} transition-transform duration-200 group-active:scale-95`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={label}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          <div className="w-full h-full rounded-full bg-muted flex items-center justify-center text-sm font-bold font-display text-muted-foreground">
            {initials}
          </div>
        )}
        {isAdd && (
          <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold leading-none border-2 border-background">
            +
          </span>
        )}
      </div>
      <span
        className={`text-[11px] font-medium max-w-[64px] truncate leading-tight ${
          viewed ? "text-muted-foreground" : "text-foreground"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

interface StoryGroup {
  authorId: string;
  username: string;
  avatarUrl?: string;
  stories: Story[];
  hasUnviewed: boolean;
}

function groupStoriesByAuthor(stories: Story[]): StoryGroup[] {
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
        hasUnviewed: false,
      });
    }
    const group = map.get(key)!;
    group.stories.push(story);
  }

  return Array.from(map.values());
}

function getInitials(username: string) {
  return username.slice(0, 2).toUpperCase();
}

interface StoryBarProps {
  onStoryGroupClick: (group: StoryGroup, startIndex?: number) => void;
  onAddStoryClick: () => void;
  currentUserId?: UserId;
}

export function StoryBar({
  onStoryGroupClick,
  onAddStoryClick,
  currentUserId,
}: StoryBarProps) {
  const { data: stories, isLoading } = useStories();

  const groups = stories ? groupStoriesByAuthor(stories) : [];

  // Filter out current user's stories from the main feed (they show as the add bubble)
  const othersGroups = currentUserId
    ? groups.filter((g) => g.authorId !== currentUserId.toText())
    : groups;

  if (isLoading) {
    return (
      <div className="flex gap-4 px-4 py-3 overflow-x-auto no-scrollbar">
        {Array.from({ length: 5 }, (_, i) => `sk-${i}`).map((k) => (
          <div
            key={k}
            className="flex flex-col items-center gap-1.5 flex-shrink-0"
          >
            <Skeleton className="w-16 h-16 rounded-full" />
            <Skeleton className="w-12 h-2.5 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex gap-4 px-4 py-3 overflow-x-auto no-scrollbar border-b border-border/60 bg-card/60"
      data-ocid="stories.bar"
      aria-label="Stories"
    >
      {/* Add story bubble */}
      <StoryBubble
        label="Your Story"
        initials="+"
        isAdd
        onClick={onAddStoryClick}
      />

      {/* Other users' stories */}
      {othersGroups.map((group, i) => (
        <StoryBubble
          key={group.authorId}
          label={group.username}
          initials={getInitials(group.username)}
          avatarUrl={group.avatarUrl}
          viewed={!group.hasUnviewed}
          onClick={() => onStoryGroupClick(group, 0)}
          index={i + 1}
        />
      ))}

      {othersGroups.length === 0 && !isLoading && (
        <div className="flex items-center text-xs text-muted-foreground italic ml-1 self-center">
          No stories yet — be the first to share!
        </div>
      )}
    </div>
  );
}

export type { StoryGroup };
