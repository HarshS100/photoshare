import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Camera, LogIn, LogOut } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useUnreadCount } from "../hooks/useNotifications";
import { NotificationPanel } from "./NotificationPanel";

export function Header() {
  const { login, logout, isAuthenticated, isLoggingIn } = useAuth();
  const { data: currentUser } = useCurrentUser();
  const { data: unreadCount } = useUnreadCount();
  const [panelOpen, setPanelOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const unread = Number(unreadCount ?? BigInt(0));

  const closePanel = useCallback(() => setPanelOpen(false), []);

  return (
    <header
      data-ocid="header"
      className="fixed top-0 left-0 right-0 z-50 h-14 bg-card border-b border-border shadow-xs flex items-center justify-between px-4"
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Camera size={16} className="text-primary-foreground" />
        </div>
        <span className="font-display font-bold text-lg tracking-tight text-foreground">
          Pixora
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {isAuthenticated && (
          <div ref={bellRef} className="relative">
            <Button
              data-ocid="header.notification_bell_button"
              variant="ghost"
              size="icon"
              onClick={() => setPanelOpen((v) => !v)}
              aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ""}`}
              className="relative text-muted-foreground hover:text-foreground h-9 w-9"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span
                  data-ocid="header.notification_badge"
                  className={[
                    "absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full",
                    "bg-primary text-primary-foreground text-[10px] font-bold",
                    "flex items-center justify-center leading-none",
                    "notification-pulse",
                  ].join(" ")}
                >
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Button>

            <NotificationPanel isOpen={panelOpen} onClose={closePanel} />
          </div>
        )}

        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            {currentUser && (
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={currentUser.profilePicture?.getDirectURL()}
                    alt={currentUser.username}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {currentUser.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-foreground hidden sm:block truncate max-w-[120px]">
                  {currentUser.username}
                </span>
              </div>
            )}
            <Button
              data-ocid="header.logout_button"
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut size={16} className="mr-1.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        ) : (
          <Button
            data-ocid="header.login_button"
            size="sm"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <LogIn size={16} className="mr-1.5" />
            {isLoggingIn ? "Signing in…" : "Sign in"}
          </Button>
        )}
      </div>
    </header>
  );
}
