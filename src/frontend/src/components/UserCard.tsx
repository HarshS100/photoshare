import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useFollowToggle, useIsFollowing } from "../hooks/useFollow";
import type { UserId, UserSummary } from "../types";

interface UserCardProps {
  user: UserSummary;
  showFollowButton?: boolean;
}

function FollowButton({ userId }: { userId: UserId }) {
  const { data: isFollowing, isLoading } = useIsFollowing(userId);
  const { follow, unfollow } = useFollowToggle(userId);
  const { data: currentUser } = useCurrentUser();

  // Don't show follow button for self
  if (currentUser && currentUser.id.toText() === userId.toText()) return null;

  if (isLoading) return <Skeleton className="h-8 w-20 rounded-full" />;

  return (
    <Button
      size="sm"
      variant={isFollowing ? "outline" : "default"}
      className="rounded-full text-xs font-semibold h-8 px-4 transition-smooth"
      onClick={(e) => {
        e.stopPropagation();
        if (isFollowing) {
          unfollow.mutate();
        } else {
          follow.mutate();
        }
      }}
      disabled={follow.isPending || unfollow.isPending}
      data-ocid="user-card.follow_button"
    >
      {follow.isPending || unfollow.isPending
        ? "..."
        : isFollowing
          ? "Following"
          : "Follow"}
    </Button>
  );
}

export function UserCard({ user, showFollowButton = true }: UserCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const avatarUrl = user.profilePicture?.getDirectURL();
  const initials = user.username.slice(0, 2).toUpperCase();
  const followers = Number(user.followerCount);
  const posts = Number(user.postCount);

  return (
    <Card
      className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-smooth border-border"
      onClick={() =>
        router.navigate({
          to: "/user/$userId",
          params: { userId: user.id.toText() },
        })
      }
      data-ocid="user-card.card"
    >
      <Avatar className="h-12 w-12 ring-2 ring-primary/20 shrink-0">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={user.username} />}
        <AvatarFallback className="bg-primary/10 text-primary font-display font-bold text-sm">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-sm text-foreground truncate">
          @{user.username}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="h-3 w-3" />
            {followers.toLocaleString()} followers
          </span>
          {posts > 0 && (
            <Badge variant="secondary" className="text-xs px-1.5 py-0 h-4">
              {posts} posts
            </Badge>
          )}
        </div>
      </div>

      {showFollowButton && isAuthenticated && (
        <div className="shrink-0">
          <FollowButton userId={user.id} />
        </div>
      )}
    </Card>
  );
}

export function UserCardSkeleton() {
  return (
    <Card className="flex items-center gap-3 p-3 border-border">
      <Skeleton className="h-12 w-12 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
      <Skeleton className="h-8 w-20 rounded-full shrink-0" />
    </Card>
  );
}
