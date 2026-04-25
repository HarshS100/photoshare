import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { Grid3X3, Pencil, UserCircle } from "lucide-react";
import { useState } from "react";
import { EditProfileModal } from "../components/EditProfileModal";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useUserPosts, useUserSummary } from "../hooks/useProfile";
import type { Post } from "../types";

function StatItem({ value, label }: { value: bigint | number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-base font-bold font-display text-foreground">
        {typeof value === "bigint" ? value.toString() : value}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function PostThumbnail({ post, index }: { post: Post; index: number }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      data-ocid={`my_profile.item.${index + 1}`}
      className="aspect-square w-full overflow-hidden bg-muted relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() =>
        navigate({
          to: "/post/$postId",
          params: { postId: post.id.toString() },
        })
      }
      aria-label={`View post: ${post.caption || "Post"}`}
    >
      {post.mediaType === "video" ? (
        <video
          src={post.mediaBlob.getDirectURL()}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          muted
          playsInline
        />
      ) : (
        <img
          src={post.mediaBlob.getDirectURL()}
          alt={post.caption}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
    </button>
  );
}

export default function ProfilePage() {
  const { data: profile, isLoading: profileLoading } = useCurrentUser();
  const { data: posts, isLoading: postsLoading } = useUserPosts(profile?.id);
  const { data: socialStats } = useUserSummary(profile?.id);
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);

  // New user — redirect to setup
  if (!profileLoading && profile === null) {
    navigate({ to: "/profile-setup" });
    return null;
  }

  if (profileLoading) {
    return (
      <div
        className="flex flex-col gap-4 p-4 max-w-lg mx-auto"
        data-ocid="my_profile.loading_state"
      >
        <div className="flex items-start gap-5">
          <Skeleton className="h-20 w-20 rounded-full shrink-0" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-5 w-36 rounded" />
            <Skeleton className="h-4 w-52 rounded" />
            <div className="flex gap-6 pt-2">
              <Skeleton className="h-8 w-14 rounded" />
              <Skeleton className="h-8 w-14 rounded" />
              <Skeleton className="h-8 w-14 rounded" />
            </div>
          </div>
        </div>
        <Skeleton className="h-8 w-full rounded-lg" />
        <div className="grid grid-cols-3 gap-0.5">
          {Array.from({ length: 9 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
            <Skeleton key={i} className="aspect-square w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const avatarUrl = profile.profilePicture?.getDirectURL();
  const initials = profile.username.slice(0, 2).toUpperCase();
  const postList = posts ?? [];

  return (
    <div className="flex flex-col max-w-lg mx-auto" data-ocid="my_profile.page">
      {/* Profile header */}
      <div className="px-4 pt-6 pb-4 space-y-4">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="shrink-0">
            <Avatar className="w-20 h-20 ring-2 ring-primary/20">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={profile.username} />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-primary font-display font-bold text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Stats */}
          <div className="flex-1 pt-1 space-y-3">
            <h1 className="text-base font-bold font-display text-foreground leading-tight">
              @{profile.username}
            </h1>
            <div className="flex gap-6">
              <StatItem value={BigInt(postList.length)} label="posts" />
              <StatItem
                value={socialStats?.followerCount ?? 0n}
                label="followers"
              />
              <StatItem
                value={socialStats?.followingCount ?? 0n}
                label="following"
              />
            </div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
            {profile.bio}
          </p>
        )}

        {/* Edit profile button */}
        <Button
          variant="outline"
          data-ocid="my_profile.edit_button"
          className="w-full h-8 text-sm font-medium"
          onClick={() => setEditOpen(true)}
        >
          <Pencil className="w-3.5 h-3.5 mr-1.5" />
          Edit profile
        </Button>
      </div>

      {/* Divider with icon */}
      <div className="border-t border-border flex items-center justify-center py-2">
        <Grid3X3 className="w-5 h-5 text-foreground" />
      </div>

      {/* Post grid */}
      {postsLoading ? (
        <div
          className="grid grid-cols-3 gap-0.5"
          data-ocid="my_profile.loading_state"
        >
          {Array.from({ length: 9 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
            <Skeleton key={i} className="aspect-square w-full" />
          ))}
        </div>
      ) : postList.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 py-16 px-4 text-center"
          data-ocid="my_profile.empty_state"
        >
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <UserCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-foreground">
            Share your first photo
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            When you share photos and videos, they'll appear on your profile.
          </p>
          <Button
            data-ocid="my_profile.primary_button"
            onClick={() => navigate({ to: "/feed" })}
            className="mt-1"
          >
            Go to feed
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5" data-ocid="my_profile.list">
          {postList.map((post, i) => (
            <PostThumbnail key={post.id.toString()} post={post} index={i} />
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editOpen && (
        <EditProfileModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          profile={profile}
        />
      )}
    </div>
  );
}
