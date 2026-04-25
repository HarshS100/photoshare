import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Principal } from "@icp-sdk/core/principal";
import { useParams, useRouter } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { PostGrid } from "../components/PostGrid";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useFollowToggle, useIsFollowing } from "../hooks/useFollow";
import { useUserPosts, useUserSummary } from "../hooks/useProfile";

function StatBlock({
  value,
  label,
}: { value: number | bigint; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-display font-bold text-lg leading-tight text-foreground">
        {Number(value).toLocaleString()}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function ProfileHeaderSkeleton() {
  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full shrink-0" />
        <div className="flex-1 flex gap-6">
          <Skeleton className="h-12 w-16 rounded" />
          <Skeleton className="h-12 w-16 rounded" />
          <Skeleton className="h-12 w-16 rounded" />
        </div>
      </div>
      <Skeleton className="h-5 w-32 rounded" />
      <Skeleton className="h-4 w-48 rounded" />
      <Skeleton className="h-9 w-full rounded-lg" />
    </div>
  );
}

function FollowButton({ targetUserId }: { targetUserId: Principal }) {
  const { data: isFollowing, isLoading } = useIsFollowing(targetUserId);
  const { follow, unfollow } = useFollowToggle(targetUserId);

  if (isLoading) return <Skeleton className="h-9 w-full rounded-lg" />;

  const pending = follow.isPending || unfollow.isPending;

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      className="flex-1 h-9 rounded-lg font-semibold transition-smooth"
      onClick={() => (isFollowing ? unfollow.mutate() : follow.mutate())}
      disabled={pending}
      data-ocid="user-profile.follow_button"
    >
      {pending ? "…" : isFollowing ? "Following" : "Follow"}
    </Button>
  );
}

export default function UserProfilePage() {
  const router = useRouter();
  const { userId } = useParams({ strict: false }) as { userId: string };
  const { data: currentUser } = useCurrentUser();

  let targetPrincipal: Principal | undefined;
  try {
    targetPrincipal = Principal.fromText(userId);
  } catch {
    targetPrincipal = undefined;
  }

  const { data: userSummary, isLoading: summaryLoading } =
    useUserSummary(targetPrincipal);
  const { data: posts = [], isLoading: postsLoading } =
    useUserPosts(targetPrincipal);

  const isSelf =
    currentUser &&
    targetPrincipal &&
    currentUser.id.toText() === targetPrincipal.toText();
  const avatarUrl = userSummary?.profilePicture?.getDirectURL();
  const initials = userSummary?.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <div className="flex flex-col" data-ocid="user-profile.page">
      {/* Top nav */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border flex items-center gap-3 px-4 py-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full"
          onClick={() => router.history.back()}
          data-ocid="user-profile.back_button"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="font-display font-bold text-base truncate">
          {summaryLoading ? (
            <Skeleton className="h-5 w-28 inline-block rounded" />
          ) : (
            `@${userSummary?.username ?? ""}`
          )}
        </span>
      </div>

      {/* Profile header */}
      {summaryLoading ? (
        <ProfileHeaderSkeleton />
      ) : !userSummary ? (
        <div
          className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground"
          data-ocid="user-profile.empty_state"
        >
          <p className="font-display font-semibold text-foreground">
            User not found
          </p>
          <p className="text-sm">This account may not exist.</p>
        </div>
      ) : (
        <div className="px-4 pt-5 pb-4 space-y-4">
          {/* Avatar + stats row */}
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 ring-2 ring-primary/30 shrink-0">
              {avatarUrl && (
                <AvatarImage src={avatarUrl} alt={userSummary.username} />
              )}
              <AvatarFallback className="bg-primary/10 text-primary font-display font-bold text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div
              className="flex flex-1 justify-around"
              data-ocid="user-profile.stats"
            >
              <StatBlock value={userSummary.postCount} label="Posts" />
              <StatBlock value={userSummary.followerCount} label="Followers" />
              <StatBlock value={userSummary.followingCount} label="Following" />
            </div>
          </div>

          {/* Username */}
          <div>
            <p className="font-display font-bold text-base leading-tight">
              @{userSummary.username}
            </p>
          </div>

          {/* Action buttons */}
          {!isSelf && (
            <div className="flex gap-2">
              <FollowButton targetUserId={userSummary.id} />
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-lg shrink-0"
                onClick={() =>
                  router.navigate({
                    to: "/messages/$conversationId",
                    params: { conversationId: userSummary.id.toText() },
                  })
                }
                data-ocid="user-profile.message_button"
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
            </div>
          )}
          {isSelf && (
            <Button
              variant="outline"
              className="w-full h-9 rounded-lg font-semibold"
              onClick={() => router.navigate({ to: "/settings" })}
              data-ocid="user-profile.edit_profile_button"
            >
              Edit Profile
            </Button>
          )}
        </div>
      )}

      {userSummary && (
        <>
          <Separator />
          <PostGrid
            posts={posts}
            isLoading={postsLoading}
            emptyMessage={isSelf ? "Share your first photo" : "No posts yet"}
          />
        </>
      )}
    </div>
  );
}
