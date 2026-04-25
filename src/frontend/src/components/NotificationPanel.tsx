import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRouter } from "@tanstack/react-router";
import { Heart, Loader2, UserPlus, Video, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Notification } from "../backend.d";
import { NotificationType } from "../backend.d";
import {
  useMarkNotificationsRead,
  useNotifications,
} from "../hooks/useNotifications";

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

function relativeTime(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  const diff = Date.now() - ms;
  if (diff < 60_000) return `${Math.max(1, Math.floor(diff / 1000))}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function actionText(type: NotificationType): string {
  if (type === NotificationType.like) return "liked your post";
  if (type === NotificationType.follow) return "started following you";
  if (type === NotificationType.storyView) return "viewed your story";
  return "interacted with you";
}

function NotificationIcon({ type }: { type: NotificationType }) {
  if (type === NotificationType.like)
    return <Heart size={12} className="text-primary" />;
  if (type === NotificationType.follow)
    return <UserPlus size={12} className="text-primary" />;
  return <Video size={12} className="text-primary" />;
}

function NotificationItem({
  notification,
  onNavigate,
}: {
  notification: Notification;
  onNavigate: () => void;
}) {
  const router = useRouter();
  const initials = notification.actorUsername.slice(0, 2).toUpperCase();

  function handleClick() {
    if (notification.postId != null) {
      router.navigate({
        to: "/post/$postId",
        params: { postId: String(notification.postId) },
      });
    } else {
      router.navigate({
        to: "/user/$userId",
        params: { userId: notification.actorId.toString() },
      });
    }
    onNavigate();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      data-ocid={`notification.item.${String(notification.id)}`}
      className={[
        "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted/60",
        !notification.read ? "bg-primary/5" : "",
      ].join(" ")}
    >
      {/* Unread dot */}
      <div className="relative shrink-0">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span
          className={[
            "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-card border border-border flex items-center justify-center",
          ].join("")}
        >
          <NotificationIcon type={notification.notificationType} />
        </span>
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-snug">
          <span className="font-semibold text-foreground">
            {notification.actorUsername}
          </span>{" "}
          <span className="text-muted-foreground">
            {actionText(notification.notificationType)}
          </span>
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {relativeTime(notification.createdAt)}
        </p>
      </div>

      {/* Unread indicator */}
      {!notification.read && (
        <span className="shrink-0 w-2 h-2 rounded-full bg-primary" />
      )}
    </button>
  );
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const panelRef = useRef<HTMLDialogElement>(null);
  const { data: notifications = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationsRead();

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen, onClose]);

  // Escape to close
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);

  function handleMarkAllRead() {
    if (unreadIds.length === 0) return;
    markRead.mutate(unreadIds);
  }

  return (
    <dialog
      ref={panelRef}
      open
      data-ocid="notification.panel"
      className="absolute top-full right-0 mt-2 w-80 sm:w-96 rounded-xl bg-card border border-border shadow-2xl overflow-hidden fade-in z-50 p-0 m-0"
      aria-label="Notifications"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="font-display font-semibold text-sm text-foreground">
          Notifications
        </h2>
        <div className="flex items-center gap-1">
          {unreadIds.length > 0 && (
            <Button
              data-ocid="notification.mark_all_read_button"
              variant="ghost"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markRead.isPending}
              className="text-xs text-primary hover:text-primary/80 h-7 px-2"
            >
              {markRead.isPending ? (
                <Loader2 size={12} className="animate-spin mr-1" />
              ) : null}
              Mark all read
            </Button>
          )}
          <Button
            data-ocid="notification.close_button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label="Close notifications"
          >
            <X size={14} />
          </Button>
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div
          data-ocid="notification.loading_state"
          className="flex items-center justify-center py-12"
        >
          <Loader2 size={20} className="animate-spin text-muted-foreground" />
        </div>
      ) : notifications.length === 0 ? (
        <div
          data-ocid="notification.empty_state"
          className="flex flex-col items-center justify-center py-12 px-4 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
            <Heart size={20} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">All caught up!</p>
          <p className="text-xs text-muted-foreground mt-1">
            No new notifications yet.
          </p>
        </div>
      ) : (
        <ScrollArea className="max-h-[420px]">
          <div className="divide-y divide-border/60">
            {notifications.map((notification) => (
              <NotificationItem
                key={String(notification.id)}
                notification={notification}
                onNavigate={onClose}
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </dialog>
  );
}
