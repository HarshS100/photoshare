import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Story, Variant_video_image } from "../backend.d";
import { useViewStory } from "../hooks/useStories";
import type { StoryGroup } from "./StoryBar";

const STORY_DURATION_MS = 5000;

interface StoriesViewerProps {
  group: StoryGroup;
  allGroups: StoryGroup[];
  startIndex?: number;
  onClose: () => void;
  onNavigateGroup: (group: StoryGroup) => void;
}

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

export function StoriesViewer({
  group,
  allGroups,
  startIndex = 0,
  onClose,
  onNavigateGroup,
}: StoriesViewerProps) {
  const [storyIndex, setStoryIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { mutate: viewStoryMutate } = useViewStory();

  const currentStory: Story | undefined = group.stories[storyIndex];
  const currentGroupIndex = allGroups.findIndex(
    (g) => g.authorId === group.authorId,
  );

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const goNext = useCallback(() => {
    if (storyIndex < group.stories.length - 1) {
      setStoryIndex((i) => i + 1);
      setProgress(0);
    } else {
      const nextGroup = allGroups[currentGroupIndex + 1];
      if (nextGroup) {
        onNavigateGroup(nextGroup);
      } else {
        onClose();
      }
    }
  }, [
    storyIndex,
    group.stories.length,
    allGroups,
    currentGroupIndex,
    onNavigateGroup,
    onClose,
  ]);

  const goPrev = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex((i) => i - 1);
      setProgress(0);
    } else {
      const prevGroup = allGroups[currentGroupIndex - 1];
      if (prevGroup) {
        onNavigateGroup(prevGroup);
      }
    }
  }, [storyIndex, allGroups, currentGroupIndex, onNavigateGroup]);

  // Mark story as viewed
  const currentStoryId = currentStory?.id;
  useEffect(() => {
    if (currentStoryId !== undefined) {
      viewStoryMutate(currentStoryId);
    }
  }, [currentStoryId, viewStoryMutate]);

  // Auto-advance timer
  useEffect(() => {
    stopTimer();
    setProgress(0);
    const interval = 50;
    let elapsed = 0;

    timerRef.current = setInterval(() => {
      elapsed += interval;
      setProgress(Math.min((elapsed / STORY_DURATION_MS) * 100, 100));
      if (elapsed >= STORY_DURATION_MS) {
        stopTimer();
        goNext();
      }
    }, interval);

    return stopTimer;
  }, [stopTimer, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev, onClose]);

  if (!currentStory) return null;

  const mediaUrl = currentStory.mediaUrl.getDirectURL();
  const isVideo = currentStory.mediaType === Variant_video_image.video;

  return (
    <dialog
      open
      className="fixed inset-0 z-50 bg-black flex items-center justify-center w-full h-full max-w-none m-0 p-0 border-none"
      data-ocid="stories.dialog"
      aria-label={`${group.username}'s story`}
    >
      {/* Media */}
      <div className="relative w-full h-full max-w-md mx-auto flex items-center justify-center">
        {isVideo ? (
          <video
            key={mediaUrl}
            src={mediaUrl}
            autoPlay
            playsInline
            className="w-full h-full object-contain"
          >
            <track kind="captions" />
          </video>
        ) : (
          <img
            key={mediaUrl}
            src={mediaUrl}
            alt="Story"
            className="w-full h-full object-contain select-none"
            draggable={false}
          />
        )}

        {/* Text overlay */}
        {currentStory.textOverlay && (
          <div className="absolute bottom-24 left-4 right-4 text-center">
            <p className="text-white text-lg font-display font-semibold drop-shadow-lg bg-black/40 rounded-xl px-4 py-2 inline-block">
              {currentStory.textOverlay}
            </p>
          </div>
        )}

        {/* Top overlay: progress bars + author + close */}
        <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/60 to-transparent">
          {/* Progress bars */}
          <div className="flex gap-1 mb-3">
            {group.stories.map((s, idx) => (
              <div
                key={s.id.toString()}
                className="flex-1 h-0.5 rounded-full bg-white/30 overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full transition-none"
                  style={{
                    width:
                      idx < storyIndex
                        ? "100%"
                        : idx === storyIndex
                          ? `${progress}%`
                          : "0%",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Author info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {group.avatarUrl ? (
                <img
                  src={group.avatarUrl}
                  alt={group.username}
                  className="w-8 h-8 rounded-full object-cover border border-white/30"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground border border-white/30">
                  {getInitials(group.username)}
                </div>
              )}
              <div>
                <p className="text-white text-sm font-semibold leading-tight">
                  {group.username}
                </p>
                <p className="text-white/70 text-xs">
                  {storyIndex + 1} / {group.stories.length}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-white hover:bg-white/20"
              onClick={onClose}
              data-ocid="stories.close_button"
              aria-label="Close stories"
            >
              <X size={18} />
            </Button>
          </div>
        </div>

        {/* Tap zones: left / right */}
        <button
          type="button"
          className="absolute left-0 top-0 w-1/2 h-full z-10 cursor-pointer focus:outline-none"
          onClick={goPrev}
          aria-label="Previous story"
          data-ocid="stories.prev_button"
        />
        <button
          type="button"
          className="absolute right-0 top-0 w-1/2 h-full z-10 cursor-pointer focus:outline-none"
          onClick={goNext}
          aria-label="Next story"
          data-ocid="stories.next_button"
        />

        {/* Arrow hints on desktop */}
        {currentGroupIndex > 0 && (
          <div className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full bg-black/40 text-white hover:bg-black/60"
              onClick={goPrev}
              aria-label="Previous"
            >
              <ChevronLeft size={20} />
            </Button>
          </div>
        )}
        {currentGroupIndex < allGroups.length - 1 && (
          <div className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full bg-black/40 text-white hover:bg-black/60"
              onClick={goNext}
              aria-label="Next"
            >
              <ChevronRight size={20} />
            </Button>
          </div>
        )}
      </div>
    </dialog>
  );
}
