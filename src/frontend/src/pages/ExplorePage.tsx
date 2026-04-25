import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, Search, Tv2, Users2 } from "lucide-react";
import { useRef, useState } from "react";
import { UserCard, UserCardSkeleton } from "../components/UserCard";
import { useUserSummary } from "../hooks/usePosts";
import { useSearchUsers } from "../hooks/useProfile";
import { useTrendingPosts } from "../hooks/useTrending";
import type { Post } from "../types";
import { MediaType } from "../types";

// ─── Vine / classic clip data ────────────────────────────────────────────────

interface VineClip {
  id: string;
  title: string;
  ytId: string;
  tag: string;
}

const VINE_CLIPS: VineClip[] = [
  {
    id: "v1",
    title: "Why You Always Lying",
    ytId: "pKFsALKv_Y8",
    tag: "Classic Vine",
  },
  {
    id: "v2",
    title: "On All Levels Except Physical, I Am a Wolf",
    ytId: "CtbMSbvXxlY",
    tag: "Deep Vine",
  },
  {
    id: "v3",
    title: "Dame Tu Cosita",
    ytId: "3ioNHLBpR5g",
    tag: "Internet Classic",
  },
  {
    id: "v4",
    title: "Ice Bucket Challenge Fail Compilation",
    ytId: "vDCFpTKgWbE",
    tag: "Fail Compilation",
  },
  {
    id: "v5",
    title: "Pen Pineapple Apple Pen (PPAP)",
    ytId: "Ct6BUPvE2sM",
    tag: "Viral Hit",
  },
  {
    id: "v6",
    title: "Best Vines Compilation 2014",
    ytId: "pqikTXTHkqY",
    tag: "Vine Compilation",
  },
  {
    id: "v7",
    title: "It's Everyday Bro (Meme Cut)",
    ytId: "hSlb1ezRqfA",
    tag: "Meme Anthem",
  },
  {
    id: "v8",
    title: "Harlem Shake Original",
    ytId: "8f7wj_RcqYk",
    tag: "Dance Meme",
  },
  {
    id: "v9",
    title: "Gangnam Style",
    ytId: "9bZkp7q19f0",
    tag: "Viral Legend",
  },
  {
    id: "v10",
    title: "Nyan Cat [original]",
    ytId: "QH2-TGUlwu4",
    tag: "Internet Artifact",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function TrendingPostMini({ post, index }: { post: Post; index: number }) {
  const { data: author } = useUserSummary(post.authorId.toText());
  const mediaUrl = post.mediaBlob.getDirectURL();
  const authorId = post.authorId.toText();

  return (
    <Link
      to="/user/$userId"
      params={{ userId: authorId }}
      className="group block"
      data-ocid={`trending.item.${index}`}
    >
      <div className="relative bg-muted rounded-xl overflow-hidden aspect-square">
        {post.mediaType === MediaType.video ? (
          <video
            src={mediaUrl}
            muted
            playsInline
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <img
            src={mediaUrl}
            alt={post.caption || "Post"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        )}
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-2 gap-1">
          <div className="flex items-center gap-1">
            <Avatar className="h-5 w-5 ring-1 ring-primary/60 shrink-0">
              <AvatarImage src={author?.profilePicture?.getDirectURL()} />
              <AvatarFallback className="bg-primary/20 text-primary text-[9px] font-bold">
                {author?.username?.slice(0, 2).toUpperCase() ?? "??"}
              </AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-semibold text-white truncate">
              {author?.username ?? "…"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-white/90">
            <span className="flex items-center gap-0.5 text-[10px]">
              <Heart size={10} className="fill-primary text-primary" />
              {post.likeCount.toString()}
            </span>
            <span className="flex items-center gap-0.5 text-[10px]">
              <MessageCircle size={10} />
              {post.commentCount.toString()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function TrendingPostSkeleton() {
  return <Skeleton className="aspect-square rounded-xl w-full" />;
}

function VineCard({ clip, index }: { clip: VineClip; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="video-card flex-none w-60 sm:w-64"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-ocid={`vine.item.${index}`}
    >
      <div className="relative w-full aspect-video bg-muted overflow-hidden rounded-lg">
        {hovered ? (
          <iframe
            src={`https://www.youtube.com/embed/${clip.ytId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1`}
            title={clip.title}
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <img
            src={`https://img.youtube.com/vi/${clip.ytId}/mqdefault.jpg`}
            alt={clip.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
        {!hovered && (
          <div className="video-play-overlay">
            <div className="h-10 w-10 rounded-full bg-black/60 flex items-center justify-center opacity-100">
              <Tv2 size={18} className="text-white ml-0.5" />
            </div>
          </div>
        )}
      </div>
      <div className="p-2.5">
        <p className="text-xs font-semibold font-display text-foreground line-clamp-2 leading-snug">
          {clip.title}
        </p>
        <span className="mt-1 inline-block text-[10px] font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">
          {clip.tag}
        </span>
      </div>
    </div>
  );
}

// ─── Inline Vine Meme (text cards interleaved in user list) ──────────────────

const VINE_QUOTES = [
  {
    quote: "Road work ahead? Uh yeah, I sure hope it does!",
    emoji: "🚧",
    tag: "2014",
  },
  {
    quote: "It is Wednesday my dudes. AAAAAAAAAAAAA",
    emoji: "🐸",
    tag: "2014",
  },
  { quote: "What ARE those?! 👟", emoji: "👟", tag: "2015" },
  { quote: "Back at it again at Krispy Kreme!", emoji: "🍩", tag: "2015" },
  { quote: "Hi! Welcome to Chili's.", emoji: "🌶️", tag: "2013" },
  { quote: "I could've dropped my croissant!", emoji: "🥐", tag: "2015" },
  {
    quote: "A potato flew around my room before you came.",
    emoji: "🥔",
    tag: "2014",
  },
  {
    quote: "You got a straw? Good, suck it up. Or nah?",
    emoji: "🥤",
    tag: "2015",
  },
  {
    quote: "Do it for the vine! Do it for the vine!",
    emoji: "🍇",
    tag: "2013",
  },
  {
    quote: "I will literally not stop doing this. Ever.",
    emoji: "🎵",
    tag: "2015",
  },
];

function InlineVineMeme({ vineIndex }: { vineIndex: number }) {
  const item = VINE_QUOTES[vineIndex % VINE_QUOTES.length];
  return (
    <div
      className="mx-4 my-3 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/5 to-primary/5 border border-primary/20 px-4 py-3 flex items-center gap-3"
      data-ocid={`explore.vine_inline.${vineIndex + 1}`}
    >
      <span className="text-2xl flex-shrink-0">{item.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground italic line-clamp-2 leading-snug">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>
      <span className="text-[10px] font-bold text-primary/60 bg-primary/10 rounded-full px-2 py-0.5 flex-shrink-0">
        VINE &rsquo;{item.tag}
      </span>
    </div>
  );
}

function InlineVineCard({ clip, index }: { clip: VineClip; index: number }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="rounded-xl overflow-hidden border border-border bg-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-ocid={`explore.vine_card.${index}`}
    >
      <div className="relative w-full aspect-video bg-muted overflow-hidden">
        {hovered ? (
          <iframe
            src={`https://www.youtube.com/embed/${clip.ytId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1`}
            title={clip.title}
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <img
            src={`https://img.youtube.com/vi/${clip.ytId}/mqdefault.jpg`}
            alt={clip.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
        {!hovered && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-10 w-10 rounded-full bg-black/60 flex items-center justify-center">
              <Tv2 size={18} className="text-white ml-0.5" />
            </div>
          </div>
        )}
      </div>
      <div className="px-3 py-2.5 flex items-center justify-between">
        <p className="text-sm font-semibold font-display text-foreground line-clamp-1">
          {clip.title}
        </p>
        <span className="ml-2 text-[10px] font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5 flex-shrink-0">
          {clip.tag}
        </span>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const { data: users, isLoading: usersLoading } = useSearchUsers(query);
  const { data: trendingPosts, isLoading: trendingLoading } =
    useTrendingPosts();
  const vineRef = useRef<HTMLDivElement>(null);

  const isEmpty = !usersLoading && (!users || users.length === 0);

  return (
    <div className="flex flex-col" data-ocid="explore.page">
      {/* Sticky search bar */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search people…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 rounded-full bg-muted border-transparent focus-visible:border-primary h-10"
            data-ocid="explore.search_input"
          />
        </div>
      </div>

      {/* ── Section 1: Trending Posts ── */}
      <section className="px-4 pt-5 pb-4" data-ocid="trending.section">
        <div className="flex items-center gap-2 mb-3">
          <Heart className="h-4 w-4 text-primary" />
          <span className="text-sm font-display font-semibold text-foreground">
            Trending Posts
          </span>
          <span className="text-[11px] text-muted-foreground ml-1">
            top by likes
          </span>
        </div>

        {trendingLoading ? (
          <div
            className="grid grid-cols-3 gap-1.5"
            data-ocid="trending.loading_state"
          >
            {Array.from({ length: 9 }, (_, i) => `sk-${i}`).map((k) => (
              <TrendingPostSkeleton key={k} />
            ))}
          </div>
        ) : trendingPosts && trendingPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5" data-ocid="trending.list">
            {trendingPosts.slice(0, 30).map((post, i) => (
              <TrendingPostMini
                key={post.id.toString()}
                post={post}
                index={i + 1}
              />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center py-10 gap-3 text-muted-foreground"
            data-ocid="trending.empty_state"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Heart className="h-6 w-6 opacity-30" />
            </div>
            <p className="text-sm">No trending posts yet</p>
          </div>
        )}
      </section>

      {/* Divider */}
      <div className="h-px bg-border mx-4" />

      {/* ── Section 2: Throwback Clips (Vine Carousel) ── */}
      <section className="pt-5 pb-4" data-ocid="vine.section">
        <div className="flex items-center gap-2 px-4 mb-3">
          <Tv2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-display font-semibold text-foreground">
            Throwback Clips
          </span>
          <span className="text-[11px] text-primary bg-primary/10 rounded-full px-2 py-0.5 ml-1">
            Classic Vibes
          </span>
        </div>

        <div className="relative">
          {/* Left scroll hint */}
          <div className="scroll-hint-left" aria-hidden="true" />
          {/* Carousel */}
          <div
            ref={vineRef}
            className="flex gap-3 overflow-x-auto carousel-smooth px-4"
            data-ocid="vine.list"
          >
            {VINE_CLIPS.map((clip, i) => (
              <VineCard key={clip.id} clip={clip} index={i + 1} />
            ))}
            {/* right padding spacer */}
            <div className="flex-none w-1" />
          </div>
          {/* Right scroll hint */}
          <div className="scroll-hint-right" aria-hidden="true" />
        </div>
        <p className="text-[10px] text-muted-foreground px-4 mt-2">
          Hover a card to preview · Tap to play
        </p>
      </section>

      {/* Divider */}
      <div className="h-px bg-border mx-4" />

      {/* ── Section 3: Discover People ── */}
      <section data-ocid="people.section">
        {!query && (
          <div className="px-4 py-3 flex items-center gap-2">
            <Users2 className="h-4 w-4 text-primary" />
            <span className="text-sm font-display font-semibold text-foreground">
              Discover People
            </span>
          </div>
        )}
        {query && !usersLoading && (
          <div className="px-4 py-3">
            <span className="text-xs text-muted-foreground">
              {users?.length ?? 0} result
              {users?.length !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
            </span>
          </div>
        )}

        {usersLoading && (
          <div
            className="flex flex-col gap-0 divide-y divide-border"
            data-ocid="explore.loading_state"
          >
            {Array.from({ length: 5 }, (_, i) => `sk-${i}`).map((k) => (
              <div key={k} className="px-4 py-2">
                <UserCardSkeleton />
              </div>
            ))}
          </div>
        )}

        {isEmpty && (
          <div
            className="flex flex-col items-center justify-center py-12 gap-4 text-muted-foreground"
            data-ocid="explore.empty_state"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-6 w-6 opacity-40" />
            </div>
            <div className="text-center">
              <p className="font-display font-semibold text-sm text-foreground">
                {query ? "No users found" : "No users yet"}
              </p>
              <p className="text-xs mt-1">
                {query
                  ? "Try a different search term"
                  : "Be the first to join!"}
              </p>
            </div>
          </div>
        )}

        {!usersLoading && users && users.length > 0 && (
          <div className="flex flex-col" data-ocid="explore.list">
            {users.map((user, i) => (
              <div key={user.id.toText()}>
                <div
                  className="px-4 py-2 border-b border-border"
                  data-ocid={`explore.item.${i + 1}`}
                >
                  <UserCard user={user} showFollowButton />
                </div>
                {/* Inline Vine meme every 3 users */}
                {(i + 1) % 3 === 0 && (
                  <InlineVineMeme vineIndex={Math.floor(i / 3)} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Vine memes shown inline when no search active */}
        {!query && !usersLoading && (
          <div className="pt-4 pb-6">
            <div className="px-4 pb-3 flex items-center gap-2 border-t border-border pt-4">
              <Tv2 className="h-4 w-4 text-primary" />
              <span className="text-sm font-display font-semibold text-foreground">
                More Classic Vines
              </span>
            </div>
            <div className="flex flex-col gap-3 px-4">
              {VINE_CLIPS.slice(0, 5).map((clip, i) => (
                <InlineVineCard key={clip.id} clip={clip} index={i + 1} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
