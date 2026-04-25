import { RouterProvider, createRouter } from "@tanstack/react-router";
import { Outlet, createRootRoute, createRoute } from "@tanstack/react-router";
import React from "react";
import { AuthGuard } from "./components/AuthGuard";
import { Layout } from "./components/Layout";
import { useAuth } from "./hooks/useAuth";
import ConversationPage from "./pages/ConversationPage";
import ExplorePage from "./pages/ExplorePage";
import FeedPage from "./pages/FeedPage";
import LandingPage from "./pages/LandingPage";
import MessagesPage from "./pages/MessagesPage";
import PostDetailPage from "./pages/PostDetailPage";
import ProfilePage from "./pages/ProfilePage";
import ProfileSetupPage from "./pages/ProfileSetupPage";
import SettingsPage from "./pages/SettingsPage";
import UserProfilePage from "./pages/UserProfilePage";

/* ---------- Root wrapper ---------- */
function RootWrapper() {
  const { isAuthenticated } = useAuth();
  return <Layout>{isAuthenticated ? <Outlet /> : <LandingPage />}</Layout>;
}

/* ---------- Redirect on index ---------- */
function IndexRedirect() {
  const { isAuthenticated } = useAuth();
  React.useEffect(() => {
    if (isAuthenticated) {
      router.navigate({ to: "/feed" });
    }
  }, [isAuthenticated]);
  return null;
}

/* ---------- Routes ---------- */
const rootRoute = createRootRoute({ component: RootWrapper });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: IndexRedirect,
});

const feedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/feed",
  component: () => (
    <AuthGuard>
      <FeedPage />
    </AuthGuard>
  ),
});

const exploreRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/explore",
  component: () => (
    <AuthGuard>
      <ExplorePage />
    </AuthGuard>
  ),
});

const messagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/messages",
  component: () => (
    <AuthGuard>
      <MessagesPage />
    </AuthGuard>
  ),
});

const conversationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/messages/$conversationId",
  component: () => (
    <AuthGuard>
      <ConversationPage />
    </AuthGuard>
  ),
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: () => (
    <AuthGuard>
      <ProfilePage />
    </AuthGuard>
  ),
});

const userProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/user/$userId",
  component: () => (
    <AuthGuard>
      <UserProfilePage />
    </AuthGuard>
  ),
});

const postDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/post/$postId",
  component: () => (
    <AuthGuard>
      <PostDetailPage />
    </AuthGuard>
  ),
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => (
    <AuthGuard>
      <SettingsPage />
    </AuthGuard>
  ),
});

const profileSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile-setup",
  component: () => (
    <AuthGuard>
      <ProfileSetupPage />
    </AuthGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  feedRoute,
  exploreRoute,
  messagesRoute,
  conversationRoute,
  profileRoute,
  userProfileRoute,
  postDetailRoute,
  settingsRoute,
  profileSetupRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
