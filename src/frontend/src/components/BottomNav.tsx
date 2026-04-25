import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, Home, MessageCircle, User } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const navItems = [
  { label: "Feed", icon: Home, path: "/feed", ocid: "nav.feed_tab" },
  {
    label: "Explore",
    icon: Compass,
    path: "/explore",
    ocid: "nav.explore_tab",
  },
  {
    label: "Messages",
    icon: MessageCircle,
    path: "/messages",
    ocid: "nav.messages_tab",
  },
  { label: "Profile", icon: User, path: "/profile", ocid: "nav.profile_tab" },
];

export function BottomNav() {
  const { isAuthenticated } = useAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  if (!isAuthenticated) return null;

  return (
    <nav
      data-ocid="bottom_nav"
      className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-card border-t border-border flex items-center safe-area-pb"
    >
      {navItems.map(({ label, icon: Icon, path, ocid }) => {
        const isActive =
          currentPath === path || currentPath.startsWith(`${path}/`);
        return (
          <Link
            key={path}
            to={path}
            data-ocid={ocid}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-colors duration-200"
          >
            <div
              className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 ${
                isActive
                  ? "text-primary scale-110"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
            </div>
            <span
              className={`text-[10px] font-medium transition-colors duration-200 ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
